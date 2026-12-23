---

name: launch-site
description: Checks a live website after its domain is connected, then sets up Google Search Console, visit counts and the share preview. Use when a site has just gone live, after a domain change, or when asked whether a site is ready or why Google can't find it.
---

# Launch the site

Start when the domain serves the site. If it doesn't, use [connect-domain](../connect-domain/SKILL.md) first. If the
network blocks you from reaching the domain, say so and give the owner the commands. Don't report a check you couldn't
run.

## 1. Check the live site

Previews can't show the real domain, so check these on it:

- The last deploy of `main` succeeded, and the live page matches it
- `http://`, `www` and every old domain redirect once, to the right page
- The [security headers](../../../public/_headers) arrive on a page and on a redirect
- An unknown address answers 404
- `robots.txt` names the sitemap, and the sitemap lists every page at the final address
- No page has `noindex`, except the 404 page
- No page mentions an old domain or a preview address
- The owner has opened it on their own phone

Fix problems through a pull request, never in the dashboard alone.

## 2. Google Search Console

It tells Google the site exists, and shows the owner which searches find it. Give them these steps together:

1. [Add a property](https://search.google.com/search-console), choose **Domain**, and enter the domain.
2. Prove ownership with **Verify with Cloudflare** if it is offered. Otherwise add the `TXT` record it shows.
3. Under **Sitemaps**, enter the full address, such as `https://example.com/sitemap.xml`. Zero pages on the first day
   is normal.
4. Under **URL inspection**, enter each page and choose **Request indexing**.

**For an old domain that now redirects:** once the redirect is live, add it as its own property. Then use Settings →
**Change of address**. Keep the redirect for at least a year. If it breaks, fixing it comes before other work.

## 3. Visit counts

Cloudflare Web Analytics is free and uses no cookies. Turn it on for the domain, then look at the live page's source.
The script must load exactly once: automatic setup and a pasted snippet together count every visit twice. Allow its
address in the security headers, and add a test for it.

## 4. The share preview

Send the link to yourself in a messaging app. The title, description and picture should be the site's own. Apps keep old
previews for a while, so a wrong one may only be out of date.

## Done when

- Every check in step 1 passed, or has an issue
- The sitemap is accepted
- The README names the live domain
- The owner knows what is still waiting, such as a domain transfer, and when to look again
