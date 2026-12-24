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

### Add a note

Add a file to `features/notes/entries/`, named with its date and time, such as
`2026-12-23-0930-short-name.md`. The newest shows first. `topic` is one of those in `features/notes/topics.ts`.

A thought is a topic and some text:

```text
---
topic: ai
---

What I think.
```

A link has more. The last three parts are optional: `excerpt` is a line or two quoted large, `note` is
what I think of it, and the text below the lines is the original, which opens when a visitor asks for it.
Quote other people word for word, and keep it short unless they allow copying.

```text
---
title: Skills For Real Engineers
author: Matt Pocock
topic: ai
link: https://github.com/mattpocock/skills
excerpt: These skills are designed to be small, easy to adapt, and composable.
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
