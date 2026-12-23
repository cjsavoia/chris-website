---

name: start-site
description: Starts a small website on Cloudflare Workers, or audits an existing one and adds what is missing. Use for a new site or repository, or when asked what a site lacks. Run it before the other site skills.
---

# Start a site

This repository, [cjsavoia/chris-website](https://github.com/cjsavoia/chris-website), is the example. Copy
its files and change the names, rather than writing your own version. If a link below doesn't open, read
the file there.

A new site starts with two pull requests, one after the other: a page that goes live, then the checks. The
next jobs can then run in separate threads:

| Skill                                        | Can start                                                           |
| -------------------------------------------- | ------------------------------------------------------------------- |
| [quality-checks](../quality-checks/SKILL.md) | As the second pull request, alone                                   |
| Building pages, one thread per feature       | Once the checks are merged                                          |
| [connect-domain](../connect-domain/SKILL.md) | Moving DNS can start now. Attaching the domain needs a first deploy |
| [launch-site](../launch-site/SKILL.md)       | When the domain serves the site                                     |

## Ask first

- The site's name, its owner, and the domain
- Whether the repository is public or private
- The license for the code, and who holds the rights to the words and pictures

**A public repository never holds original photos.** Phone photos carry the place they were taken, and
deleting a file leaves it in the history.

## An existing site

Report what you find before you change anything. Add only what is missing, and keep working tests. The
repository's own `CLAUDE.md` wins over these skills.

| Look at                                                           | To learn                                                     |
| ----------------------------------------------------------------- | ------------------------------------------------------------ |
| `package.json`, the Cloudflare settings file, the last deploy log | How it builds and deploys                                    |
| `gh api repos/OWNER/REPO/rules/branches/main`                     | Whether `main` is really protected, whatever the README says |
| Lint, type and test settings                                      | What a tool already catches                                  |
| The README next to the code                                       | What it describes that no longer exists                      |
| `curl -sI` on `www` and every old domain                          | Whether each one redirects or serves a copy                  |
| `npm audit --audit-level=high`                                    | Known security problems                                      |

## A new site

### First pull request: a page that goes live

Keep it bare, so Cloudflare has something to publish and the history starts clean.

1. **A page.** Plain HTML with a greeting and the owner's name.
2. **Cloudflare.** Copy [wrangler.json](../../../wrangler.json). Set `name` to the repository's name and
   `compatibility_date` to today. Only the `assets` folder is published. `"preview_urls": true` makes
   Cloudflare post a preview address on each pull request.
3. **A small check.** A GitHub job named `check` that runs `npx wrangler deploy --dry-run`. The rules that
   protect `main` need a job with that name.
4. **License.** Say who holds the rights to the code, and to the words and pictures.
5. **README.** What the site is and how its owner likes to work. Describe only what is there.

An empty repository needs one commit on `main` before a pull request can open. Agree with the owner how it
gets there, because a push to `main` publishes the site once Cloudflare is connected.

After the merge, connect Cloudflare with the first step of [connect-domain](../connect-domain/SKILL.md), and
have the owner protect `main` as [quality-checks](../quality-checks/SKILL.md) describes.

### Second pull request: the checks

1. **Tools.** Copy [package.json](../../../package.json), [.npmrc](../../../.npmrc) and
   [.nvmrc](../../../.nvmrc). Update each tool to its current exact version, then commit the lockfile.
2. **Types.** Copy [tsconfig.json](../../../tsconfig.json). Keep every strict option.
3. **Lint, tests and the GitHub check.** Follow [quality-checks](../quality-checks/SKILL.md).
4. **Security headers.** Copy [_headers](../../../public/_headers). It blocks everything the page doesn't
   use, so allow a source only when a page needs it.
5. **A 404 page** that leads back to the homepage.
6. **CLAUDE.md.** Under 20 lines, holding only what no tool can check.

Pages are then built in pull requests, where the owner sees them on a preview address before anything goes
live.

## Done when

- The live address shows the first page
- `npm run check` passes in a fresh clone after `npm ci`
- `main` refuses a pull request whose `check` fails
