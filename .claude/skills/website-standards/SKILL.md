---

name: "website-standards"
description: "Provision, harden or sweep a small website on GitHub + Cloudflare Workers: repo, Worker, domain, HTTPS, info@ email, strict TypeScript, lint, tests, one CI check. Brings project instructions, README and CLAUDE.md into line."
---

# Small website on GitHub + Cloudflare Workers

Two halves. **Part A** provisions a site: repo, Worker, domain, HTTPS and email. **Part B** hardens
it: types, lint, browser tests, CI, and branch rules. A new site does A, then B. An existing site
starts at B1, the audit, and only takes from A what it's missing.

**Every run also brings the written rules into line.** Compare the project instructions, README and `CLAUDE.md`
with B7. Where one is missing or out of style, show the user the exact new text, and change it only once they
agree: README and `CLAUDE.md` in a PR, project instructions in the project's settings. On a site already set up,
this plus the B1 audit is a **clean sweep**.

The principle behind B: turn rules into checks that run the same way on every PR, and leave to
judgment only what no tool can decide. Size everything to the site: check what would be broken for a
visitor, never what only holds today's design in place.

**Always:** the repo's own `CLAUDE.md` and ADRs win over this skill. One exception: ask before
treating a "no build step, no npm" line as a ban, since it may be an old default this skill replaces. Never push to `main`. The user
merges. Claude's GitHub access can't change repo settings or rulesets, so give the user the click
steps (C2–C3), then verify them through the API.

| Placeholder    | Example           | Meaning                                                           |
| -------------- | ----------------- | ----------------------------------------------------------------- |
| `<owner>`      | `acme-studio`     | GitHub user or org that owns the repo (prefer a paid org, see C1) |
| `<site>`       | `acme-website`    | Repo name and Worker name (keep them the same)                    |
| `<domain>`     | `example.com`     | The primary domain                                                |
| `<old-domain>` | `example-old.com` | Any extra domain that should redirect to `<domain>`               |
| `<owner-name>` | `Jane`            | Whose site it is (contact card, email forwarding)                 |

---

# Part A: Provision

## A1. Repository layout

```
<site>/
  public/            served as is: *.html, styles.css, 404.html, _headers, robots.txt, sitemap.xml,
                     favicons (.svg .ico 32px .png apple-touch-icon), <owner-name>.vcf, images/, fonts/
  public/js/         built from src/ (gitignored)
  src/main.ts        the page script, strict TypeScript (B2)
  src/worker.ts      optional: domain redirects or a language redirect (A2)
  tests/*.spec.ts    Playwright (B4)
  assets/            originals (full-res photos, brand files, docs). Never deployed.
  wrangler.jsonc  package.json  package-lock.json  .nvmrc  tsconfig.json  biome.json
  .htmlvalidate.json  knip.json  playwright.config.ts
  .github/workflows/ci.yml  .github/dependabot.yml  .github/pull_request_template.md
  README.md  CLAUDE.md  .gitignore   (.DS_Store node_modules/ .wrangler/ public/js/ test-results/)
```

- Only `public/` is deployed. Keep the repo **private** if `assets/` holds originals, because phone
  photos carry GPS data.
- Use clean, root-absolute URLs (`/about`, `/images/x.jpg`). Cloudflare serves `about.html` at
  `/about`.
- No framework and no runtime dependencies. npm is for dev tools only (B2–B5).
- **Files show what they're for.** Keep everything for one feature together, and let the build find it. Where a
  rule applies only to some files, show that in the file's name or folder so lint can enforce it. Lint also stops
  parts that shouldn't mix from importing each other.

## A2. `wrangler.jsonc`

```jsonc
{
  "name": "<site>",
  "compatibility_date": "YYYY-MM-DD", // today, when created
  // Type-checks src/ (strict), then builds it into public/js before every `wrangler dev`,
  // `wrangler deploy` and `wrangler versions upload`. esbuild alone strips types without checking them,
  // so without tsc here Cloudflare deploys code that CI would reject.
  "build": { "command": "tsc -p . && npm run build", "watch_dir": "src" },
  "assets": { "directory": "./public", "not_found_handling": "404-page" },
  "previews": {} // preview URL per branch / PR
}
```

**With extra domains or www → apex:** redirect in code, not in the dashboard (A6 step 5 says when a
dashboard rule is still right). Add `"main": "src/worker.ts"`, and put `"binding": "ASSETS"` and
`"run_worker_first": true` in `assets`. Wrangler bundles the TypeScript itself.
This `src/worker.ts` gives one canonical address, keeps the path and query, and leaves previews and localhost alone:

```ts
interface Env {
  ASSETS: Fetcher;
}
const PRIMARY = '<domain>';
const REDIRECT_HOSTS = new Set(['www.<domain>', '<old-domain>', 'www.<old-domain>']);
const SECURITY_HEADERS = [
  'Content-Security-Policy',
  'X-Frame-Options',
  'X-Content-Type-Options',
  'Referrer-Policy',
  'Permissions-Policy',
  'Strict-Transport-Security',
];
export default {
  async fetch(request, env): Promise<Response> {
    const page = await env.ASSETS.fetch(request);
    const url = new URL(request.url);
    if (!REDIRECT_HOSTS.has(url.hostname)) return page;
    url.protocol = 'https:';
    url.hostname = PRIMARY;
    url.port = '';
    const headers = new Headers({ Location: url.href });
    for (const name of SECURITY_HEADERS) {
      const v = page.headers.get(name);
      if (v) headers.set(name, v);
    }
    return new Response(null, { status: 301, headers });
  },
} satisfies ExportedHandler<Env>;
```

- **List every hostname.** One that is attached to the Worker but missing from the list serves a copy of the site.
- **`_redirects` is for paths only**, such as a renamed page. It can't match a domain. Its rules keep
  working behind this Worker, because `env.ASSETS.fetch` applies them.
- **Free plan limit:** with `true`, every image and font is a Worker request. The account shares
  100,000 a day across its sites, and past that Cloudflare answers with an error (429), on `<domain>`
  too. On a photo-heavy site use `["/*", "!/images/*", "!/fonts/*"]`: pages still redirect, and image
  addresses on the old domain load without redirecting.

**Language redirect (site in two languages, e.g. `/` and `/fr/`):** set `"run_worker_first": ["/"]` so only
the homepage runs the script. Send a 302 to `/fr/` (keeping the query) when the browser ranks French above
English by `q` value, unless the User-Agent is a bot or link preview, the Referer is the site's own `/fr/`
(they just asked for English), or a `lang=en|fr` cookie set by the language switch says otherwise. The 302
carries `Vary: Accept-Language, Cookie` and `Cache-Control: private, no-store`, and the page served from `/`
gets the same `Vary` appended. Add `hreflang` alternates (en, fr, x-default) to both pages and the sitemap.

**Any response the Worker builds itself skips `public/_headers`**, so a redirect has no HSTS, CSP or
X-Frame-Options unless the Worker adds them. Keep `_headers` the one source: fetch the asset first and copy its
security headers onto every redirect, with the loop above.

Type every Worker from its first commit with `tsconfig.worker.json` (B2): `interface Env { ASSETS: Fetcher }`
and `satisfies ExportedHandler<Env>`, never a hand-written `ASSETS` type checked as browser code.

**Typed config (`cloudflare.config.ts`): not yet.** Ignore wrangler's `cf migrate` banner until wrangler reads
that file without `--experimental-new-config`. Without the flag or `wrangler.jsonc`, it runs its auto-setup.

## A3. `public/_headers`

```
/*
  Content-Security-Policy: default-src 'self'; script-src 'self' https://static.cloudflareinsights.com; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data:; connect-src 'self' https://cloudflareinsights.com https://*.cloudflareinsights.com; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'
  X-Frame-Options: DENY
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: geolocation=(), microphone=(), camera=(), payment=(), usb=()
  Strict-Transport-Security: max-age=31536000

/fonts/*
  Cache-Control: public, max-age=31536000, immutable

/<owner-name>.vcf
  Content-Type: text/vcard; charset=utf-8
  Content-Disposition: attachment; filename="<Owner-Name>.vcf"
```

Add hosts to the CSP only when the site really uses them. For Google Fonts, add
`https://fonts.googleapis.com` to style-src and `https://fonts.gstatic.com` to font-src. Self-hosting
fonts is simpler. Leave `includeSubDomains` and `preload` out of HSTS unless every subdomain is HTTPS.

## A4. Page basics

- Every page has charset, viewport, title, description, canonical, Open Graph tags (og:image is
  1200×630), `twitter:card`, favicons, and the stylesheet.
- **Read the share title and description as a visitor would, not only check that they exist.** Set
  `og:site_name`. iMessage can drop the site name before a colon in the title, so what follows must read
  well alone, capitalized: "Name: Art, Classes & Events", not "Name: art and classes".
- Add `robots.txt` (with a Sitemap line), `sitemap.xml` with clean URLs, JSON-LD
  (`LocalBusiness`) on the home page, a `404.html` linking home, and `favicon.ico` at the root.
- **Every absolute URL uses `<domain>`.** Searching `public/` for any old domain must come back empty.
- **Contact without a backend:** `mailto:`, and only if the owner wants their number public, `tel:`, `sms:`,
  WhatsApp (`https://wa.me/<digits>`) and a `.vcf` card. Add a form only when it's needed.
- **Changed share picture:** give it a new file name, because phones keep the old one.
- **Images:** keep two sizes, both with metadata stripped, and the original in `assets/`:
  `convert in.jpg -auto-orient -strip -resize 2000x2000\> -quality 82 public/images/x.jpg` and
  `-resize 800x800\> -quality 80 …/x-800.jpg`. Use `srcset` with `loading="lazy"`. Aim for under
  about 600 KB and 120 KB.

## A5. Connect GitHub to Cloudflare (Workers Builds)

1. Create `<owner>/<site>`, private, and push the skeleton. Protect `main` in C3.
2. Cloudflare → **Workers & Pages → Create → Import a repository**. Authorize the **Cloudflare
   Workers & Pages GitHub app** for `<owner>`, then pick the repo.
3. Build settings:
   - **Worker name:** `<site>` (it must match `name`).
   - **Build command:** leave **empty**. Workers Builds installs dependencies from the lockfile, and
     the `build` hook runs strict tsc, then esbuild. If a
     build log says esbuild is missing, set it to `npm ci`.
   - **Deploy command:** `npx wrangler deploy`. It uses the wrangler pinned in `package.json`.
   - **Non-production branch deploy command:** `npx wrangler versions upload` (the default; this gives
     preview URLs).
   - **Root directory:** `/`. **Production branch:** `main`.
4. From then on, merging to `main` deploys. Every PR gets a preview at
   `https://<branch>-<site>.<subdomain>.workers.dev`. A failed build leaves the last version live.

## A6. Domain on Cloudflare (DNS first, registration later)

1. **Add a domain** → `<domain>` → Free plan. Compare the scanned records with the old registrar's
   DNS page. Keep **MX, SPF, DKIM and DMARC**, verification TXT records and subdomains in use. Delete
   the old website `A`/`CNAME` records for `@` and `www`.
   - Before starting, read the current DNS through `https://dns.google/resolve?name=<domain>&type=NS|A|MX|DS`
     so you can tell the user exactly which records to expect and whether DNSSEC (DS) is on.
   - **GoDaddy parked domains** come with parking `A` records (15.197.142.173, 3.33.152.147), `www`
     and `ftp` CNAMEs, `_domainconnect`, and a block of `*.secureserver.net` email CNAMEs (calendar,
     email, fax, files, imap, mail, mobilemail, pop, smtp) plus two secureserver MX. Ask whether any
     @<domain> mailbox is used. If not, delete every record. If it is, keep them but set the CNAMEs
     to DNS only (grey cloud).
2. **DNSSEC:** turn it **off** at the old registrar _before_ switching nameservers.
3. **Nameservers:** at the registrar, replace them with Cloudflare's two.
   - GoDaddy: DNS → Nameservers → Change → "I'll use my own nameservers".
   - Squarespace, including domains from Google Domains: DNS → Domain Nameservers → Use custom.
   - Check with `dig NS <domain> +short`. Cloudflare emails when the domain is **Active**.
   - Resolvers cache the old NS for hours. To confirm the switch right away, query the SOA
     (`dns.google/resolve?name=<domain>&type=SOA`): `*.ns.cloudflare.com` there means it's live, and
     the next steps don't need to wait for Active.
4. Worker → **Settings → Domains & Routes → Add → Custom domain:** `<domain>`, `www.<domain>`, and any
   old domains. Cloudflare creates the DNS records and certificates. A conflicting `A`/`CNAME` record
   must be deleted first.
   **Keep old domains attached, and renewed, for as long as they should redirect.** The code only runs
   for hostnames that reach the Worker.
5. **One canonical address: in code by default**, with the redirect Worker (A2), so it is reviewed, tested on every
   PR and restored with a revert. A deleted dashboard rule goes unnoticed, and the old domain then serves a copy.
   Page renames go in `public/_redirects`.

   **A Cloudflare Redirect Rule is still right when:**
   - the old domain has no Worker or repo behind it. It then needs proxied placeholder records
     (`A @` and `A www` → `192.0.2.1`);
   - a rule already works, such as `www` on a site whose Worker runs only on `/`. Record it in the README;
   - the free plan's Worker limit matters (A2);
   - a redirect is down and the code can't ship soon. Remove the rule once the code is live.

   For a rule, match the exact hostname, use a dynamic 301 to
   `concat("https://<domain>", http.request.uri.path)`, and tick **Preserve query string**. **Never use "All
   incoming requests" in `<domain>`'s own zone:** it loops the live site. For `www` alone, use the
   "Redirect from WWW to root" template. When `www` is a Worker custom domain, the dashboard warns "Your
   DNS configuration may not be proxying traffic for www": choose **Ignore and deploy rule anyway**, never
   "Create a new proxied DNS record" (it would clash with the custom domain).

   **Use one mechanism per hostname.** Dashboard rules run before the Worker and hide the code. To move a redirect
   into code, deploy first, then delete the rule, then check each hostname live with a path and query:
   `curl -sI "https://www.<domain>/page?x=1"`. The preview can't show it, because it isn't on the real domains.

## A7. HTTPS

Under SSL/TLS, set **Full (strict)** (never Flexible). Turn on **Always Use HTTPS** and **Automatic
HTTPS Rewrites**, and set the **minimum TLS to 1.2**. Check that `curl -sI http://<domain>` returns
301 to https, and `curl -sI https://www.<domain>` returns 301 to `https://<domain>/`.

In Claude's cloud container a new domain is usually not on the network allowlist: request
`<domain>` and `www.<domain>` with the environment-update card, then run the curl checks yourself
rather than asking the user to.

## A8. Email

**Forwarding with Cloudflare Email Routing (free)**, for `info@<domain>` to the owner's inbox. Go to
`<domain>` → **Email → Email Routing → Get started**:

1. Add the destination inbox and click the verification link sent to it.
2. Create the custom address `info@<domain>` pointing to it. A catch-all is optional.
3. Let Cloudflare add its **MX and SPF** records. Remove old MX records only if that mail is unused.
4. Replies come from the personal address. Sending _as_ info@ needs an SMTP service.

**Real mailbox** (Google Workspace or Microsoft 365): keep the provider's MX, SPF and DKIM records,
set to DNS only (grey cloud).

**Either way:** add `_dmarc TXT "v=DMARC1; p=quarantine; rua=mailto:<you>@<domain>"`. Then send a
test email to info@. Use `p=none` first if the owner _sends_ as the domain through a service whose
SPF/DKIM aren't set up.

**Domains that only redirect** (`<old-domain>`): add `@ TXT "v=spf1 -all"` and
`_dmarc TXT "v=DMARC1; p=reject"`, so nobody can spoof them.

## A9. Registration transfer (optional, whenever unblocked)

Cloudflare Registrar charges at cost. The domain must already be Active (A6).

- **Locks:** no transfer within 60 days of a registration or transfer. Change contact details _after_ the transfer,
  because a change at GoDaddy can add a 60-day lock. Renew first if the domain expires within 15 days.
- **At the old registrar:** turn privacy off if required, unlock the domain, and get the auth code (GoDaddy:
  Transfer → Transfer away; Squarespace: Registration → Transfer away). Keep auto-renew on until it completes.
- **At Cloudflare:** Domain Registration → Transfer Domains, enter the code, pay, and approve the old registrar's
  email. It takes 1–7 days without affecting the site or email. Then turn on auto-renew and DNSSEC.

## A10. Extras (free)

Cloudflare Web Analytics (below; the CSP already allows it), Google Search Console (below), and a Google
Business Profile for local businesses.

**Web Analytics on a site with a Worker:** put the snippet in every page, and set Web Analytics → Manage
site to **Enable with JS Snippet installation**. Don't rely on automatic setup there: it can skip pages,
or run alongside the snippet so the script loads twice. Test that every page
has the snippet once, then confirm in a browser that the live page loads one script.

**Google Search Console** (Google's free dashboard for being found in search; do it once the domain serves the
site). Give the user every step at once, with direct links (`…/search-console/sitemaps?resource_id=sc-domain:<domain>`,
`…/inspect?resource_id=sc-domain:<domain>`):

1. First check `https://<domain>/sitemap.xml` and `/robots.txt` live: 200, clean URLs on `<domain>`, a
   `Sitemap:` line, no `noindex`.
2. search.google.com/search-console → **Add property** → **Domain** (left box) → `<domain>`.
3. **Verify with Cloudflare** if offered. Otherwise add the `google-site-verification=` TXT in Cloudflare DNS
   (Name `@`), then **Verify** (retry after a few minutes).
4. **Sitemaps** → the **full URL** `https://<domain>/sitemap.xml` (the relative one didn't take) → Submit.
   "Discovered pages: 0" is normal on day one.
5. **URL inspection** → **Request indexing** for every page in the sitemap. Repeat after big content updates.
6. Optional: Settings → Users and permissions → add `<owner-name>` as Full user.
7. **Redirect-only domains:** add and verify each as its own Domain property, with no sitemap. Then Settings →
   **Change of address** → `<domain>`:
   - The redirect must be **live first**: Google checks for a 301 from the old homepage.
   - It doesn't cover subdomains. For `www.<old-domain>`, add a URL-prefix property
     (`https://www.<old-domain>/`) and submit it there too. `www.<domain>` needs none.
   - Keep the redirect for at least 180 days, and preferably as long as the domain is owned. Don't select
     **Cancel move**. If the redirect breaks during the move, restore it before other work.

**Share preview:** check `https://www.opengraph.xyz/url/https%3A%2F%2F<domain>`.

**DNSSEC** can be enabled in Cloudflare (DNS → Settings) any time. If a registration transfer is planned, do **not**
add the DS record at the old registrar: Cloudflare publishes it once the transfer lands. Check with RDAP
(`rdap.verisign.com/com/v1/domain/<domain>`: `secureDNS.delegationSigned` and the registrar entity).

**Live-side audit:** the gap list covers DNSSEC, DMARC on every domain, the SSL mode and the
registrar (RDAP), and an outstanding transfer (A9) gets its own issue.

---

# Part B: Harden

## B1. Audit first (report this table before changing anything)

| Area            | Look at                                                                                                                                                                                                                                     |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Stack           | `package.json`, the build tool, `wrangler.jsonc` (`assets.directory`, `build`, `main`) and **the dashboard's build command** (ask, or read a Workers Builds log)                                                                            |
| Scripts         | where the browser JS lives, file count and lines, inline scripts                                                                                                                                                                            |
| Types           | `tsconfig`, `@ts-check`                                                                                                                                                                                                                     |
| Lint and format | which tools, pinned or not                                                                                                                                                                                                                  |
| Tests           | what exists and what it covers (fit, behaviour, links, a11y, site facts, golden diffs)                                                                                                                                                      |
| CI              | workflows, **job names**, triggers, browser list, PR comments                                                                                                                                                                               |
| Pinning         | `.nvmrc`, `engines`, lockfile, caret vs exact versions                                                                                                                                                                                      |
| GitHub          | `gh api repos/O/R` (merge flags), `repos/O/R/rulesets`, `repos/O/R/rules/branches/main`. Compare with what the docs and ADRs _claim_: an ADR can describe a ruleset that doesn't exist. A 403 "Upgrade to GitHub Pro" means the C1 fallback |
| Rules           | the project instructions, `CLAUDE.md`, ADRs, PR template and issue conventions, against B7. List written rules that lint or a test could hold. Check the README against reality too: it can describe forms or scripts that no longer exist  |
| Security        | `npm audit --audit-level=high`                                                                                                                                                                                                              |
| Redirects       | `curl -sI` on `www` and every old domain, with a path and query. Say which mechanism answers each (code, `_redirects` or a dashboard rule), and flag any that serve a copy of the site                                                      |

**Add only what's missing.** Never rewrite working tests, rename jobs, drop browsers or triggers, or
rename env variables the repo already uses (for example `PW_CHROME`). Where an ADR rules a tool out
(no bundler, no CSS tooling), respect it.

## B2. Typing

The default is strict TypeScript. Pick the route:

- **Under about 300 lines of JS, no bundler ban:** move it to `src/*.ts`. Build with
  `esbuild src/main.ts --bundle --minify --sourcemap --target=es2020 --format=iife --outfile=public/js/main.js`
  as `npm run build`, run from the `wrangler.jsonc` `build` hook (A2) after `tsc -p .`, so Cloudflare's
  build type-checks too, not just CI. Point the `<script>` tag at
  `/js/main.js`.
- **Over about 300 lines, or the repo bans a bundler:** use `allowJs` + `checkJs` + `// @ts-check` on
  every file, with JSDoc types. There's no build step. Port to `.ts` later, file by file.
- **The repo has a framework build** (Astro, Vite, Eleventy): use its own TypeScript path, or checkJs.
  Never add a second pipeline.
- Port faithfully. Use a `must(root, selector, Type)` helper that throws on missing elements, and
  write null checks instead of `!`.
- **Wrong states can't be written.** Shape types so an invalid combination doesn't compile. Check outside data once,
  where it comes in, and trust the type after that.

`tsconfig.json` (strict flags, for the browser). Set `include` to wherever the
browser code lives. In an Eleventy repo, `src/` is templates.

```json
{
  "compilerOptions": {
    "target": "es2020",
    "lib": ["es2023", "dom", "dom.iterable"],
    "module": "esnext",
    "moduleResolution": "bundler",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "exactOptionalPropertyTypes": true,
    "noImplicitReturns": true,
    "noImplicitOverride": true,
    "noFallthroughCasesInSwitch": true,
    "useUnknownInCatchVariables": true,
    "forceConsistentCasingInFileNames": true,
    "verbatimModuleSyntax": true,
    "erasableSyntaxOnly": true,
    "allowImportingTsExtensions": true,
    "noEmit": true,
    "skipLibCheck": true,
    "types": []
  },
  "include": ["src"]
}
```

For checkJs, add `"allowJs": true, "checkJs": true`, and drop `erasableSyntaxOnly` and
`allowImportingTsExtensions`. If the tests are TypeScript, add `tests/tsconfig.json` extending this
with `"types": ["node"]`, including `.` and `../playwright.config.ts`. Then `typecheck` becomes
`tsc -p . && tsc -p tests`.

**With a Worker (`src/worker.ts`, redirect or language):** the browser config can't type it (no `Fetcher`,
`ExportedHandler`). Add `"exclude": ["src/worker.ts"]` to the root config, and add
`tsconfig.worker.json` extending it with `"lib": ["es2023"]`, `"types": ["@cloudflare/workers-types"]`
(a pinned dev dependency) and `"include": ["src/worker.ts"]`, with `exclude` reset to `[]`. Then
`typecheck` = `tsc -p . && tsc -p tsconfig.worker.json && tsc -p tests`, and the `wrangler.jsonc` build hook
becomes `tsc -p . && tsc -p tsconfig.worker.json && npm run build`, because wrangler bundles the Worker
without checking its types. knip finds wrangler's `main` by itself.

## B3. Static analysis

- **Biome**, exact version (`--save-exact`):

  ```json
  {
    "vcs": { "enabled": true, "clientKind": "git", "useIgnoreFile": true },
    "files": { "includes": ["**", "!archive", "!assets", "!public/js", "!package-lock.json", "!public/*.svg", "!**/*.html"] },
    "formatter": { "enabled": true, "indentStyle": "space", "indentWidth": 2, "lineWidth": 110 },
    "javascript": { "formatter": { "quoteStyle": "single" } },
    "linter": { "enabled": true, "rules": { "preset": "recommended" } }
  }
  ```

  - Use `preset`; `recommended: true` is deprecated.
  - Keep HTML out: Biome's HTML lint flags valid ARIA.
  - **Formatter:** on only if no PRs are open (`gh api 'repos/O/R/pulls?state=open'`). Stale merged
    branches don't count. Otherwise turn it off, and format in a later PR on its own.
  - **Warnings don't fail `check`** (for example `noDescendingSpecificity` and `noImportantStyles` in
    hand-written CSS). Leave them, and give their count in the PR.
  - Exclude CSS if an ADR rules out CSS tooling.
  - For a deliberate CSS fallback (`100vh` then `100svh`), put
    `/* biome-ignore lint/suspicious/noDuplicateProperties: fallback */` above the second line.
  - A vendor property such as `-webkit-user-drag` needs
    `/* biome-ignore lint/correctness/noUnknownProperty: WebKit only */`.
- **No code comments.** A lint rule bans comments. If code needs explaining, use a better name or a test. The only
  exceptions are a browser quirk and a tool's own ignore line, each with its reason.
- **A size limit.** Set a limit for a page's first download, and fail the check when it goes over.
- **html-validate** (`html-validate:recommended`) runs on the served HTML. For a framework, that's the
  built output. For an intentional exception, use
  `<!-- [html-validate-disable-next RULE -- reason] -->`. A house style rule can be turned off in
  `.htmlvalidate.json`. That file takes no comments, so write the reason in the README. The usual hits
  on hand-written HTML:
  - `no-implicit-button-type`: fix it by adding `type="button"`, which changes nothing visible.
  - `no-inline-style` and `tel-non-breaking`: turn these off as house style, because fixing
    `tel-non-breaking` changes line wrapping.
- **knip** for unused files, exports and dependencies. Then **prove it works**: plant an unused file
  (`src/orphan.ts`), or an unused export in a second module that `main` imports, and confirm knip
  reports it. An export planted in the only entry module is never reported. Framework plugins (for
  example Eleventy's) can mark every passthrough file as an entry and hide everything. If so, disable
  the plugin (`"eleventy": false`) and list the entries yourself.
- **Site rules:** a small Node script, run as part of `lint`, that reads the HTML and CSS. It turns design
  and content choices into rules, without comments or a style guide nobody reads. Add only rules this site needs:
  - **Looks have names.** Colors, fonts, text sizes and animation times are custom properties in `:root`,
    and a raw value anywhere else fails. Changing a named value is a redesign and passes. Leave spacing
    out when most gaps are one-offs.
  - **Repeated facts agree.** The page title and share title, the descriptions, the job title in the page and in
    JSON-LD, degree names, dates, and captions shown in two places.
  - **Behaviour the markup settles.** Outside links open in a new tab (if that's the site's choice), images
    have `alt`, repeated groups are set up the same way, shown counts match, and no link leaves `#top` in the
    address.
  - Each failure names the line and the fix. Don't move page copy into typed data files just to check it.

## B4. Tests (Playwright against `wrangler dev`)

Compare with what already exists and **add only what's missing**.

**Cheapest check first.** Follow the order in B7. A browser test is only for what a browser alone can show
(layout, keyboard, scrolling, focus, contrast). Facts, links and files that exist need no browser.

**Keep the browser suite small:**

- Aim for a dozen or so tests and a whole CI check of about two minutes. One site went from 93
  browser runs and a 6.5-minute check to 20 runs and under 2 minutes, and caught more deliberate mistakes.
- Load a page once and resize it through every size, measuring all sections in one pass. Never one page
  load per size.
- Read sections, menu links and counts from the page. Don't write out colors, order or section heights: a
  redesign should not fail a test.
- Wait for a condition (`expect.poll`), not for a fixed time.
- Collect script errors and CSP violations in a shared fixture, so every test checks for them.
- Run layout and behaviour in WebKit too: Safari breaks lines differently and has caught overlaps
  Chromium missed. Run axe, headers and redirects in Chromium only.
- Test browsers don't show everything an iPhone does (its URL bar, memory limits, recoloring a page in
  dark mode, whether scrolling and animation feel smooth). Have the user try those changes on the preview.
  Prefer the browser's own smooth scroll to a scripted one, which can stutter on a real iPhone.
- Formal proofs, simulation testing, fuzzing and canary releases don't fit a site this size.

**If the suite is already large,** cut it with proof: make the same deliberate mistakes against the old and
the new suite, and replace the old one only when the new one catches at least as many. Tell the user
which checks are dropped on purpose.

`playwright.config.ts`:

```ts
webServer: { command: 'npx wrangler dev --port 8787 --ip 127.0.0.1', url: 'http://127.0.0.1:8787',
             reuseExistingServer: !process.env.CI, timeout: 60_000, env: { WRANGLER_SEND_METRICS: 'false' } },
use: { baseURL: 'http://127.0.0.1:8787',
       ...(process.env.CHROME_PATH ? { launchOptions: { executablePath: process.env.CHROME_PATH } } : {}) },
```

The coverage to have. On a multi-page site, run fit, files-exist and axe on **every page in
`sitemap.xml`, plus the 404 page**:

1. **Fit:** at 320, 375, 390, 430, 768, 1024, 1280, 1440 and 1920 px, nothing spills sideways.
   Block images for speed, but wait for the fonts when measuring text. If sections fill the screen, add
   short and sideways screens and a 20px root font size, and check that nothing overlaps or is cut off.
   Where text must stay on one line, require a few pixels to spare: CI's fonts can run slightly wider.
2. **Files exist** (a quick rule over the built files when there is one, otherwise requests):
   - Collect every same-origin URL from `src`, `href` (not `#` anchors), `srcset`, `imagesrcset` and
     `data-*` image attributes, **relative paths included** (resolve them against the page). Then
     `request.get` each one.
   - Don't rely on page loads: lazy and `srcset` images are never requested.
   - Fail on `pageerror`.
   - Guard against an empty collection with a small floor per page (`> 5`), not a site-wide number.
3. **Accessibility:** `@axe-core/playwright`, failing on `serious` and `critical`. If a real
   violation can't be fixed in this PR, disable that single rule in the test, and file
   an issue with the reason.
4. **Behaviour:** every interactive widget (menu, lightbox, filters, expanding groups) opens, works, closes
   **and opens again** in the right state, and a double tap does no harm. If a
   test finds a bug that's already live (for example, focus not moving into a dialog), keep the port
   faithful. Leave out that one assertion, and file an issue with the reason.
5. **Redirects** (only with a redirect Worker): run
   `request.get('/page?x=1', { headers: { host: 'www.<domain>' }, maxRedirects: 0 })` against
   `wrangler dev`, and expect a 301 to `https://<domain>/page?x=1`. Do the same for each old domain, and
   for `/` and a missing page. Expect the same security headers as a page. Check that `host: '<domain>'`
   gets a 200, and that a `_redirects` rule, if there are any, still works.
   With a language redirect, test a table of cases (French browser, English listed first but ranked lower,
   American, French refused with `q=0`, cookie overrides both ways, Googlebot, a WhatsApp preview) for
   302 vs 200, `Location` with the query kept, and `Vary`. Check that only `/` redirects. On every case,
   expect the same security headers as a plain asset page such as `/fr/`.
6. **Phone first screen:** at 320×568, 360×740, 375×667, 375×812, 390×844, 393×852, 412×915, 414×896
   and 430×932, set the viewport height to about 75% of the screen (the space between Safari's bars).
   On the home page the hero fits, the main call-to-action is fully visible without scrolling, and
   nothing spills sideways. Width-only fit tests miss a CTA below the fold on a small phone.
7. **Site facts** (no browser needed): read the copy for the owner's promises and facts, and test them. Examples: the
   exact phone, WhatsApp, email and donate links; JSON-LD fields; `lang`; "never more than 5
   ingredients" with the shown count matching the list. Allow documented exceptions, such as "recipe
   coming soon".

## B5. One command, one CI job

- **Scripts:** `build`, `dev`, `typecheck`, `lint` (`biome check`), `format`
  (`biome check --write`), `html`, `unused` (`knip`), `test`, and `check`, which runs them in that
  order.
- **Pinning:** add `.nvmrc` with `22` and `engines.node`, and commit the lockfile. Pin new dev tools
  exactly. Leave existing caret ranges alone; Dependabot keeps them current.
- **CI:** if the repo already has a required job (usually `check`), add the new steps to it, keeping
  its browsers, triggers and comments. Otherwise create `.github/workflows/ci.yml`:

  ```yaml
  name: ci
  on: { pull_request: {}, push: { branches: [main] } }
  permissions: { contents: read }
  concurrency: { group: 'ci-${{ github.ref }}', cancel-in-progress: true }
  jobs:
    check:
      runs-on: ubuntu-latest
      timeout-minutes: 10
      steps:
        - uses: actions/checkout@v4
        - uses: actions/setup-node@v4
          with: { node-version-file: .nvmrc, cache: npm }
        - run: npm ci
        - run: npx playwright install --with-deps chromium webkit
        - run: npm run check
          env: { WRANGLER_SEND_METRICS: 'false' }
        - if: failure()
          uses: actions/upload-artifact@v4
          with: { name: playwright-report, path: test-results/, retention-days: 7 }
  ```
- **Dependabot:** one grouped PR a month per ecosystem.

  ```yaml
  # .github/dependabot.yml
  version: 2
  updates:
    - package-ecosystem: npm
      directory: /
      schedule: { interval: monthly }
      open-pull-requests-limit: 1
      groups: { all-npm: { patterns: ["*"] } }
    - package-ecosystem: github-actions
      directory: /
      schedule: { interval: monthly }
      open-pull-requests-limit: 1
      groups: { all-actions: { patterns: ["*"] } }
  ```

  Security fixes come separately, if Dependabot security updates are on.

**Before-and-after comparison, instead of golden files or stored screenshots,** which need updating by hand. A
script (`npm run changes`):

- Builds the version before the change (`git archive <commit>`) in a temporary folder, with its own `npm ci` only
  if `package-lock.json` differs.
- Compares **every built file**, not only the HTML: a logo color lives in an SVG.
- Lists the changed files, words and links in the PR comment, with before-and-after pictures of only the screens
  that differ (phone and desktop, light and dark). Drop the pictures if they slow CI down noticeably.
- In CI, uses `fetch-depth: 2`, compares with `HEAD^1`, and never fails the check (`continue-on-error: true`).

## B6. Prove it (before opening the PR)

1. **`npm run check` is green.** Record how long it takes.
2. **Mutations:** commit your work first. Then break one thing per check, confirm it fails **for
   that reason**, and restore it with `git checkout -- <file>`:
   - a site fact (an ingredient, a link)
   - an image path, inside `srcset` and as a relative path
   - a TypeScript null case: it must fail `npm run check` **and** `npx wrangler deploy --dry-run`
   - `==` (lint)
   - a duplicate id (html-validate)
   - a missing `alt` (axe)
   - a planted unused file, or an unused export in an imported module (knip)
   - each site rule (B3): a raw color, a share title that no longer matches, an outside link without a new tab

   **Keep the browser mistakes as a command** (`npm run test:breaks`) when the site has real behaviour to
   test. It holds a list of mistakes, each with the test meant to catch it. For each one it copies the site
   to a temporary folder, makes the mistake, builds, and runs only that test. Run it when the tests change,
   not on every PR. Three traps:
   - Give each copy its own port and `--inspector-port`, or parallel `wrangler dev` servers clash.
   - Count a run where no test ran as a failure of the command, not as a caught mistake.
   - Fail when the text to replace is no longer in the file, so the list can't go stale.

   **Checks still work after a move.** After moving or renaming files, repeat the planted mistakes for every check
   that names a path. A check that looks in the wrong place passes silently.
3. **Unchanged output:**
   - Diff the built or served files against `main`. For CSS, compare the browser's parsed rules
     (`CSSStyleSheet.replaceSync`, then each rule's `cssText`, normalizing whitespace and `.5` vs `0.5`).
     Reformatting must parse identically.
   - Compare screenshots at every width and state: top, scrolled (sticky bar), widget open, and `#contact`. Use
     per-section shots if `main` scrolls internally.
   - Run old against old first to measure noise from image decoding and lazy loading. Don't
     `await img.decode()` on lazy images without a timeout.
4. **Deploy dry-run:** in a fresh copy, run `npm ci`, then **the dashboard's build command** (if any),
   then `npx wrangler deploy --dry-run`. The built JS must be among the files read.

## B7. Rules, README and issues

**Where a rule lives:** the first of these that can hold it, and only there. First, arrange the code so the
mistake can't be made. Then a type (B2), a lint rule (B3), a test (B4), and written words last: the README
(decisions about this site no tool can check), then the project instructions (how the user and Claude work on any
site). When a tool starts to enforce a written rule, delete the sentence. Delete any text that only repeats what
the code says.

**Fix the cause,** even when the change is bigger. A workaround gets copied. Remove the old way in the same change.
Every bug fixed leaves behind a type, a lint rule or a test, and its message points to the real fix.

**Project instructions** are the part of this skill that is always on, so following the skill means following
them. They name no site, owner or skill.

```markdown
- Keep messages short and plain. Lead with the answer.
- Do only what I asked. Suggest extras, don't add them. A question or a draft is not a go-ahead.
- Read the README before changing the site.
- Commit often, test locally, push once. Batch fixes into one push, because every push reruns GitHub's tests.
- When I correct something, make it a type, lint rule or test if possible, not a note.
- New copy is short and natural, with no filler. Don't reword the owner's own words.
- Show me phone and desktop pictures before calling a visible change ready.
- Facts and links about the owner go live only after I approve them. Keep their private contact details out of issues, PRs and commits.
- Tell me when a PR is green and safe to merge. If PRs overlap, say which goes first. I merge.
```

**`CLAUDE.md`** holds only what an agent needs inside the repo:

```markdown
# Working on this repo

- Never push to `main`: it deploys straight to <domain> through Cloudflare Workers Builds.
- One branch and one PR per change, squash-merged. Share the preview link. Only the user merges.
- Read README.md before changing the site.
- Every PR starts from an issue and says `Closes #N` in its description, so merging closes the issue.
- `npm run check` must pass before a PR. CI runs the same, and a red check is never handed over.
  If a type, lint rule or test can hold a rule, write that instead of adding a line here.
- No framework, no runtime dependencies. `public/js/` is built output: never edit it.
- Never commit a password, key or token.
```

- **PR template:** Closes #, What changes, How it looks (preview link, phone screenshot), Checks.
- **README:** only what is specific to this site: whose it is and the live address, what's in each folder
  (originals in `assets/`, stripped web copies in `public/images/`), the npm commands, the Cloudflare settings
  from A5, common edits, decisions no tool can check (one line each, with the reason), and any table lint reads.
  Keep a palette picture and what each color is for. **Leave out** color codes (the stylesheet has them), counts,
  rules a tool enforces, and the history of changes.
- **Issues:** one tracking issue plus one per step. Close each one as it lands, with a comment
  linking the PR or the API evidence.

---

# Part C: Lock down GitHub

## C1. Where the repo lives

Rulesets on a **private** repo need a paid plan. On a free personal account, GitHub refuses with
"Upgrade to GitHub Pro or make this repository public". Put site repos in a paid organization.

**If the repo must stay on a free personal account:** still apply the C2 merge settings, which work on
free, and keep the required CI job and the CLAUDE.md rule "never push to `main`". Record in the
tracking issue that `main` is protected only by convention until the repo moves (C1) or the account
upgrades. Don't make the repo public to get rulesets if `assets/` or its history holds originals or
personal data.

To move one:

1. GitHub Settings → General → **Transfer**. Old URLs keep redirecting, and `gh api` still accepts the old name.
2. Cloudflare Worker → **Settings → Build**: reconnect the repo at its new owner, installing the GitHub app if
   asked. Until then pushes don't deploy, but the live site, domain, DNS and email are unaffected.
3. Update the repo in the Claude project's settings.

## C2. Merge settings

Under **Settings → General → Pull Requests:**

- **Allow squash merging** only; untick merge commits and rebase merging.
- Squash default message: **pull request title and description**.
- Tick **Automatically delete head branches**.
- **Allow auto-merge** is optional.

To verify: `gh api repos/O/R --jq '{allow_merge_commit,allow_rebase_merge,allow_squash_merge,delete_branch_on_merge,squash_merge_commit_title,squash_merge_commit_message}'`
should show `false,false,true,true,"PR_TITLE","PR_BODY"`.

## C3. The `protect-main` ruleset

Set this up only after the `check` job has run at least once, so it can be picked.

**Desktop, by import:**

1. Save the JSON below as `protect-main.json`.
2. Go to **Settings → Rules → Rulesets → New ruleset → Import a ruleset** and pick the file.
3. Review the form, then **Create**.

On a personal-account repo, delete the `OrganizationAdmin` entry first. If the required check has
another name, change `"context"`. This is an export of a
working ruleset:

```json
{
  "name": "protect-main",
  "target": "branch",
  "enforcement": "active",
  "conditions": { "ref_name": { "include": ["~DEFAULT_BRANCH"], "exclude": [] } },
  "bypass_actors": [
    { "actor_id": null, "actor_type": "OrganizationAdmin", "bypass_mode": "pull_request" },
    { "actor_id": 5, "actor_type": "RepositoryRole", "bypass_mode": "pull_request" }
  ],
  "rules": [
    { "type": "deletion" },
    { "type": "non_fast_forward" },
    { "type": "required_linear_history" },
    {
      "type": "pull_request",
      "parameters": {
        "required_approving_review_count": 0,
        "dismiss_stale_reviews_on_push": true,
        "require_code_owner_review": false,
        "require_last_push_approval": false,
        "required_review_thread_resolution": true,
        "allowed_merge_methods": ["squash"]
      }
    },
    {
      "type": "required_status_checks",
      "parameters": {
        "strict_required_status_checks_policy": false,
        "do_not_enforce_on_create": true,
        "required_status_checks": [{ "context": "check", "integration_id": 15368 }]
      }
    }
  ]
}
```

**By hand (phone):** **Settings → Rules → Rulesets → New branch ruleset**, with the same settings:

- Name `protect-main`, **Active**, target **Include default branch**. Bypass: _Organization admin_ and
  _Repository admin_, each **For pull requests only**.
- Tick **Restrict deletions**, **Block force pushes** and **Require linear history**.
- **Require a pull request before merging:** 0 approvals, **Dismiss stale approvals**, **Require conversation
  resolution**, and **Squash** as the only merge method.
- **Require status checks to pass:** `check` from GitHub Actions, "up to date" off, **Do not require status
  checks on creation** on. Leave everything else off, then **Create**.

**Verify:** `gh api repos/O/R/rules/branches/main` should list `deletion`, `non_fast_forward`,
`required_linear_history`, `pull_request` and `required_status_checks` (with `check`). An open PR
should show `mergeable_state: clean`.

## C4. Ship

Open the PR as a draft and subscribe to it. Wait for `check` and the **Workers Builds** check run,
then mark the PR ready. The user merges. After the merge, confirm the Workers Builds run on `main`
succeeded, and that the live site serves the new files (for example `/js/main.js` returns 200).
Then close the issues.

---

# Launch checklist

Confirm each one with evidence: a private repo in the paid org, page basics (A4), the Worker and a PR preview (A5),
the domain, kept email records and redirects (A6), HTTPS (A7), a test email and DMARC (A8), the B1 audit and every
B6 step, merge settings and ruleset (C2, C3), Search Console, Web Analytics, DNSSEC and the share preview (A10), and
an issue for any pending transfer (A9). The README records the live domain and its Cloudflare setup.

**Brand colours** come from the owner: if axe flags their contrast, show screenshots of each option before asking.
If they keep the colour, close the issue as a brand decision and record it in the README and the test.

# Kickoff prompt for a new site

> Build a website for `<business>` at `<domain>` in `<owner>/<site>` using the website-standards skill. Pages:
> `<list>`. Contact: `<email>`. Open a PR, then list the dashboard steps left for me.

# Gotchas

- In Claude's cloud container, the preinstalled Chromium is under `/opt/pw-browsers/`
  (for example `chromium-1243/chrome-linux64/chrome`). Pass that path as `CHROME_PATH`.
- If the preinstalled Playwright browser differs from the pinned `@playwright/test`, point
  `CHROME_PATH` (or the repo's own variable) at that Chromium. Don't install a second browser.
- Biome's first CSS format makes a big diff that parses identically. Say so in the PR.
- esbuild's `--sourcemap` ships `main.js.map` publicly. That's fine for a brochure site; drop the
  flag if the source shouldn't be readable.
- Workers Builds installs the dev tools on every deploy, which adds a few seconds.
- Don't combine a TypeScript port and a framework migration in one PR.
- Keep fixes the tools find separate from refactors when the repo asks for that (ADRs). Disable the
  rule with a reason and file an issue instead.
