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

After changing the tests, run `npm run test:breaks`. It breaks copies of the site on purpose and expects a
test to fail each time.

| Folder      | What goes there                                                           |
| ----------- | ------------------------------------------------------------------------- |
| `features/` | One folder per feature: its markup, styles, images and test               |
| `pages/`    | One file per page, which puts features together. The build finds them all |
| `shared/`   | What two or more features use                                             |
| `public/`   | Files served as they are                                                  |
| `lint/`     | The lint rules no tool had ready                                          |

The site is live at [chrissavoia.com](https://chrissavoia.com). Merging to `main` publishes it through
Cloudflare Workers, and every other address redirects there.

### The database

The site's content lives in PostgreSQL, and each feature owns its part:

| File          | What it holds                                                                |
| ------------- | ---------------------------------------------------------------------------- |
| `tables.ts`   | The tables, in [Drizzle](https://orm.drizzle.team), and what a row must obey |
| `content.sql` | The rows                                                                     |

The build starts a real Postgres inside Node with [PGlite](https://pglite.dev), creates the tables and
adds the rows. A feature imports `database` from `shared/database/database.ts` and asks for what its page
needs. There is no server to reach and no password to leak, so every build works the same on a laptop, on
GitHub and on Cloudflare. The types come from the tables, so renaming a column stops the type check
wherever the old name is still used.

After changing a `tables.ts`, run `npm run db:migrate` and commit the migration it writes. A test fails
if you forget. To move to a hosted Postgres, change the driver in `shared/database/database.ts`.

### Add a note

Add a row to `note` in `features/notes/content.sql`. `id` becomes its address, as in `/notes#akins-laws`,
and the newest `added` shows first, though the page doesn't show the date. A thought is a note with
`words` and no `link`. Its words are Markdown.

For a link, add a row to `link` first. `title` is a short name, such as `Anki`. `words` is then what I
think of it, in plain text, and may be empty. `summary` says in new words what the page covers. It isn't
shown, but it helps find related notes. `excerpt` is a line or two quoted under the note. `original` is
the full text in Markdown, which opens when a visitor asks for it. Quote other people word for word, and
keep it short unless they allow copying.

Then run `npm run db:measure`. A small language model on your computer turns each note's meaning into a list
of numbers in `vectors.sql`, and [pgvector](https://github.com/pgvector/pgvector) finds the notes that sit
closest together. A test fails if you forget. The build only reads the numbers, so it never needs the model.

The build loads the picture a site offers for sharing. If it has none, save your own as
`features/notes/images/short-name.webp`, 1200 pixels wide.

## License

The code is [MIT](LICENSE), so take what is useful. My name, words and pictures are not part of that:
© 2026 Chris Savoia, all rights reserved.
