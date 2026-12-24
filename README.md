# Chris Savoia

My personal website, and an example of how I like code to be written. If you are an agent or a person
about to work on one of my projects, start here.

## How I like to code

- **A mistake becomes a rule.** When something goes wrong twice, add a lint rule or a test whose message
  says how to fix it. Written instructions get missed. A failing check doesn't.
- **No comments.** A good name, a type or a test says it better and can't go stale. The one exception is
  a link to an outside bug the code works around. [The lint rule](lint/no-comments.ts) enforces it.
- **Test what a visitor does.** A few broad, fast tests in a real browser beat a pile of unit tests.
- **Use the platform.** HTML and CSS come first, then strict TypeScript when a page needs it. A
  dependency has to earn its place.
- **Keep what changes together in one place.** Each feature gets its own folder, with its page, styles
  and test, and never imports from another feature.
- **Small pull requests.** One change each, checked the same way on every machine.

## Work on it

You need Node 22.

```sh
npm ci
npx playwright install chromium webkit
npm run dev
```

| Command         | What it does                                     |
| --------------- | ------------------------------------------------ |
| `npm run fix`   | Fixes what the linters can, and removes comments |
| `npm run lint`  | Lint, formatting, HTML, types and unused code    |
| `npm test`      | The browser tests                                |
| `npm run check` | Both, exactly as GitHub runs them                |

| Folder      | What goes there                                                           |
| ----------- | ------------------------------------------------------------------------- |
| `features/` | One folder per feature: its markup, styles, images and test               |
| `pages/`    | One file per page, which puts features together. The build finds them all |
| `shared/`   | What two or more features use                                             |
| `public/`   | Files served as they are                                                  |
| `lint/`     | The lint rules no tool had ready                                          |

Merging to `main` publishes the site through Cloudflare Workers.

### The database

The site's content lives in PostgreSQL. Each feature that has content owns up to three files:

| File          | What it holds                                                                |
| ------------- | ---------------------------------------------------------------------------- |
| `tables.ts`   | The tables, in [Drizzle](https://orm.drizzle.team), and what a row must obey |
| `content.sql` | The rows                                                                     |
| a query file  | What the page asks for, such as `features/about/experience.ts`               |

`npm run build` starts a real Postgres inside Node with [PGlite](https://pglite.dev), creates the tables,
adds the rows and renders the pages from typed queries. There is no server to reach and no password to
leak, so every build works the same on a laptop, on GitHub and on Cloudflare. The types come from the
tables, so renaming a column stops the type check wherever a page still uses the old name.

After changing a `tables.ts`, run `npm run db:migrate` and commit the migration it writes. A test fails
if you forget. To move to a hosted Postgres, change the driver in `shared/database/database.ts`.

### Add an AI note

Add a file to `features/ai-notes/entries/`, named with its date, such as `2026-12-23-short-name.md`. The
newest shows first. `note` is what I think of it, and the text below the lines is the original. Both are
optional.

```text
---
title: Skills For Real Engineers
author: Matt Pocock
link: https://github.com/mattpocock/skills
note: Why this helps me.
---

The text of the original.
```

### Add a project

Add it to `features/projects/projects.ts`, with two pictures of its homepage in `features/projects/images/`,
1600 and 800 pixels wide.

## How it looks

[DESIGN.md](DESIGN.md) holds the design system. The build turns its tokens into CSS variables, and
`npm run lint` checks them, contrast included.

## License

The code is [MIT](LICENSE), so take what is useful. My name, words and pictures are not part of that:
© 2026 Chris Savoia, all rights reserved. The robot arm
and the typeface have [their](public/models/LICENSE.txt) [own](public/fonts/LICENSE.txt) licenses. Quoted posts, pictured websites and credited
photographs belong to their owners.
