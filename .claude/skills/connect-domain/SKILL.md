---

name: connect-domain
description: Connects a website's repository to Cloudflare, then sets up its domain, HTTPS, redirects from www and old domains, and email forwarding. Use for DNS, nameserver, certificate, redirect, domain transfer or info@ email work on a site.
---

# Connect the domain

Most of this happens in dashboards that only the owner can open. Look up what you can first, then give them every
step at once, with the exact values to expect.

**Order matters:** a wrong step here can take down a live site or its email. Before changing DNS, list the current
records and ask whether anyone uses an address at the domain.

## 1. Deploys

Cloudflare → Workers & Pages → Create → Import a repository.

| Setting                    | Value                                                 |
| -------------------------- | ----------------------------------------------------- |
| Worker name                | The `name` in [wrangler.json](../../../wrangler.json) |
| Build command              | Empty                                                 |
| Deploy command             | `npx wrangler deploy`                                 |
| Command for other branches | `npx wrangler versions upload`                        |
| Production branch          | `main`                                                |

From then on, merging to `main` publishes the site and every pull request gets a preview address. A failed build
leaves the last version live.

## 2. DNS

1. Read the current records, and whether DNSSEC is on:
   `https://dns.google/resolve?name=example.com&type=NS`, then `A`, `MX`, `TXT` and `DS`.
2. Cloudflare → Add a domain. Compare what it found with the old provider's list. Keep every email record (`MX`,
   and the `TXT` records for SPF, DKIM and DMARC) and every subdomain in use. Remove only the old website's `A` and
   `CNAME` records for the domain and `www`.
3. Turn DNSSEC off at the registrar **before** changing nameservers. Otherwise the domain can stop resolving.
4. Replace the nameservers at the registrar with Cloudflare's two. When the `SOA` record names Cloudflare, the
   change is live.
5. Worker → Settings → Domains & Routes → add the domain, `www`, and every old domain. This needs a first deploy.

Keep old domains renewed and attached for as long as they should redirect.

## 3. HTTPS

Under SSL/TLS, choose Full (strict), turn on Always Use HTTPS, and set the minimum version to TLS 1.2.

## 4. One address

Redirect `www` and old domains in code, where a test covers it and a revert restores it. A dashboard rule can be
deleted without anyone noticing.

1. Save the Worker below as `src/worker.ts` and set the domains. List every hostname attached to the Worker,
   because one that is missing serves a copy of the site.
2. In `wrangler.json`, add `"main": "src/worker.ts"`. In `assets`, add `"binding": "ASSETS"` and
   `"run_worker_first": true`.
3. Add `src` to `include` in `tsconfig.json`.
4. Test each hostname, with a path and a query:

   ```ts
   const response = await request.get('/page?x=1', {
     headers: { host: 'www.example.com' },
     maxRedirects: 0,
   });
   expect(response.status()).toBe(301);
   expect(response.headers().location).toBe('https://example.com/page?x=1');
   ```

The Worker:

```ts
const home = 'example.com';
const redirected = new Set(['www.example.com', 'example.net', 'www.example.net']);
const securityHeaders = [
  'Content-Security-Policy',
  'Permissions-Policy',
  'Referrer-Policy',
  'Strict-Transport-Security',
  'X-Content-Type-Options',
];

type Site = { ASSETS: { fetch: (request: Request) => Promise<Response> } };

export default {
  async fetch(request: Request, { ASSETS }: Site): Promise<Response> {
    const page = await ASSETS.fetch(request);
    const url = new URL(request.url);
    if (!redirected.has(url.hostname)) {
      return page;
    }
    const headers = new Headers({ Location: `https://${home}${url.pathname}${url.search}` });
    for (const name of securityHeaders) {
      const value = page.headers.get(name);
      if (value) {
        headers.set(name, value);
      }
    }
    return new Response(null, { status: 301, headers });
  },
};
```

- `public/_redirects` handles renamed pages on the same site. It can't match a domain.
- `public/_headers` doesn't apply to a response the Worker makes, so the Worker copies the security headers over.
- Every file now counts as a Worker request, and the free plan has a daily limit for the whole account. On a site with
  many photos, use `["/*", "!/images/*"]` instead of `true`.
- Dashboard rules run before the Worker. When replacing one, deploy the code first, then delete the rule.

## 5. Email

**Forwarding:** the domain → Email → Email Routing. Add the owner's inbox, have them click the confirmation link,
then create `info@`. Let Cloudflare add its records. Replies will come from the owner's own address.

**An existing mailbox:** leave its records as they are, set to DNS only.

Add a `TXT` record at `_dmarc` for every domain, so nobody can send mail in its name:

| Domain                 | Records                                                                                      |
| ---------------------- | -------------------------------------------------------------------------------------------- |
| Sends or receives mail | `_dmarc`: `v=DMARC1; p=quarantine`. Start with `p=none` if another service sends mail for it |
| Only redirects         | `_dmarc`: `v=DMARC1; p=reject`, and at the root `v=spf1 -all`                                |

## 6. Moving the registration (optional)

The site doesn't need it. A domain usually can't move within 60 days of being registered or moved, and changing its
contact details can restart that wait. Unlock it, get the code from the old registrar, and enter it at Cloudflare. Turn
DNSSEC and automatic renewal on afterwards.

## Done when

Replace `example.com`, and check every hostname:

```sh
curl -sI http://example.com
curl -sI "https://www.example.com/page?x=1"
```

- Each one answers 301 to the `https://` address, keeping the path and query
- The domain itself answers 200
- A test message to `info@` arrives
