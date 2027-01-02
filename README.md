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
- **Keep what changes together in one place.** Each feature gets its own folder, with its pages, styles
  and tests, and never imports from another feature.
- **Small pull requests.** One change each, checked the same way on every machine.

## Work on it

You need Node 22.

```sh
npm ci
npx playwright install chromium webkit
npm run dev
```

| Command            | What it does                                                    |
| ------------------ | --------------------------------------------------------------- |
| `npm run fix`      | Fixes what the linters can, and removes comments                |
| `npm run lint`     | Lint, formatting, HTML, types and unused code                   |
| `npm test`         | The browser tests                                               |
| `npm run check`    | Both, exactly as GitHub runs them                               |
| `npm run pictures` | Takes the picture each city and country shows when it is shared |

Tests run in Chrome and in Safari's engine. One that never opens a page, such as the robot's motion, or whose file ends
in `.chrome.spec.ts` runs in Chrome only. GitHub splits the tests over six machines, three for each browser.

The robot and the globe's land move in every test but are not drawn, because drawing them took most of the time. A test
that looks at them says `test.use({ isDrawn: true })`, and fails with a reminder when it forgets.

After changing the tests, run `npm run test:breaks`. It breaks copies of the site on purpose and expects a
test to fail each time.

| Folder      | What goes there                                                   |
| ----------- | ----------------------------------------------------------------- |
| `features/` | One folder per feature: its pages, styles, images, rows and tests |
| `shared/`   | What two or more features use                                     |
| `robot/`    | The robot, on its own                                             |
| `settings/` | The settings, on their own                                        |
| `public/`   | Files served as they are                                          |
| `lint/`     | The lint rules no tool had ready                                  |

The site is live at [chrissavoia.com](https://chrissavoia.com). Merging to `main` publishes it through
Cloudflare Workers, and every other address redirects there.

### Add a feature

Add a folder to `features/`. The build and the tests find what is in it, so there is no list to add it to, and two
features can change at the same time without a conflict:

| File          | What it does                                                                    |
| ------------- | ------------------------------------------------------------------------------- |
| `page.ts`     | The feature's pages, each with its address                                      |
| `view.ts`     | What is on them                                                                 |
| `style.css`   | Their styles                                                                    |
| `browser.ts`  | Their script                                                                    |
| `images/`     | Their pictures. Each `.svg` straight in it is a drawing that the robot can make |
| `tables.ts`   | The tables, and `content.sql` their rows                                        |
| `*.spec.ts`   | The tests. `tables.spec.ts` lists the rows that Postgres must refuse            |
| `mistakes.ts` | What `npm run test:breaks` breaks                                               |
| `limits.json` | The pages that may be a bigger download than usual, in kB                       |
| `README.md`   | How to change it                                                                |

Only `page.ts` is needed. What two features need goes in `shared/`. A lint rule fails when code names the folder of
another feature, and `shared/` names none.

The build adds the header, the menu, the switches and the footer around each page. These fields are optional:

| Field     | What it does                                                                           |
| --------- | -------------------------------------------------------------------------------------- |
| `menu`    | Puts the page in the menu, under this name and at this place                           |
| `robot`   | Stands the robot behind the page, with its tool and speed switches                     |
| `file`    | Writes one more file for visitors to download, like the contact card                   |
| `picture` | Shows this picture when the page is shared, instead of the robot                       |
| `scripts` | Loads the `browser.ts` of the folders named here; `robot` draws the page's one drawing |

### Find out more

- Each folder in `features/` has a README that says how to change it
- [The cards](shared/cards/README.md) that a page with a list of drawings is made of
- [The robot](shared/robot/README.md)
- [The settings](shared/settings/README.md)
- [The database](shared/database/README.md)

## License

The code is [MIT](LICENSE), so take what is useful. My name, words and pictures are not part of that:
© 2026 Chris Savoia, all rights reserved. The arm is Universal Robots' and the gripper Robotiq's, as
[the robot's README](shared/robot/README.md) says, and the font has [its own license](public/fonts/LICENSE.txt).
