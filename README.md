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

Tests that never open a page, such as the robot's motion, run in Chrome only. The rest also run in Safari's engine.

After changing the tests, run `npm run test:breaks`. It breaks copies of the site on purpose and expects a
test to fail each time.

| Folder      | What goes there                                                           |
| ----------- | ------------------------------------------------------------------------- |
| `features/` | One folder per feature: its markup, styles, images and test               |
| `pages/`    | One file per page, which puts features together. The build finds them all |
| `shared/`   | What two or more features use                                             |
| `robot/`    | The robot, on its own                                                     |
| `settings/` | The settings, on their own                                                |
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

### Add a page

Add `pages/<name>.ts`. Its `main` comes from a feature's `view.ts`, and the build adds the header, the menu, the
switches and the footer around it. These fields are optional:

| Field     | What it does                                                                           |
| --------- | -------------------------------------------------------------------------------------- |
| `menu`    | Puts the page in the menu, under this name and at this place                           |
| `robot`   | Stands the robot behind the page, with its tool and speed switches                     |
| `file`    | Writes one more file for visitors to download, like the contact card                   |
| `scripts` | Loads the `browser.ts` of the folders named here; `robot` draws the page's one drawing |

### Add a link

1. Add a row to `features/links/content.sql`, near its neighbors, because the page keeps the order of the rows:

   ```sql
   (
     'Coding Machines', 'Stories', 'coding-machines',
     'A short story about programmers who find strange code in their compiler.',
     'https://www.teamten.com/lawrence/writings/coding-machines/'
   ),
   ```

   That is the title, the topic, the name of the drawing, the summary and the address.

2. Add the drawing as `features/links/images/<name>.svg`.
3. Run `npm run check`.

The rules for a row are in `tables.ts`. When a row breaks one, the build stops and says where and why:

```
features/links/content.sql:123: "Story" is not a link topic. Choose from AI, Engineering, Space, Learning, Puzzles, Stories.
```

It also refuses a link that is already there, a summary that runs long and an address with a tracking code. The sentence
comes from the name of the rule, so a new rule in any `tables.ts` explains itself. `content.spec.ts` tries every mistake.

For a new topic, add it to `topics` in `tables.ts` and run `npm run db:migrate`.

The drawing is one path of straight lines, 400 by 300, with a title that
says what it shows. The laser etches the lines in the order they come.

### Change the contact card

Edit `features/contact/details.ts`, which the page and the card share. The picture is `features/contact/headshot.jpg`:
keep it small and square, without location or camera details.

### The robot

The arm is a Universal Robots UR10g-1750 with a Robotiq 2F-85 gripper, a laser or a pen. It brings, etches or
writes a drawing, like a link's on Bookmarks or the name on the front page.

The robot itself is in `robot/`. It knows nothing about the site, and a lint rule keeps it that way, so it can be
used and tested on its own. It is built from parts, and a new arm, tool or rule is one more part:

```ts
const robot = createRobot({
  model: ur10g1750,
  tool: gripper,
  speed: 0.5,
  rules: [stayAboveFloor, avoidSingularities],
  start,
});
robot.moveTowards(target, seconds);
robot.setSpeed(1);
robot.changeTool(laser);
```

| File            | What it does                                                                       |
| --------------- | ---------------------------------------------------------------------------------- |
| `program.ts`    | What a program is made of: `move`, `follow`, `set`, `wait` and `when`              |
| `robot.ts`      | The robot: moves towards a target, as fast as its limits and rules allow           |
| `model.ts`      | The arm: its lengths, and the most its joints and its tool may do                  |
| `tools.ts`      | The tools, and how far each one reaches                                            |
| `rules.ts`      | Keeps it above the floor, and clear of its shoulder, elbow and wrist singularities |
| `motion.ts`     | Eases the hand towards the target                                                  |
| `kinematics.ts` | Works out the six joint angles that put the hand there                             |
| `rope.ts`       | Hangs a cable between two places, so that it swings, bends and stays off the arm   |
| `knot.ts`       | How one knot of that cable pulls on the next                                       |

The joints never turn faster than on
[Universal Robots' data sheet](https://www.universal-robots.com/manuals/latest/en/datasheets/ur10g-1750/). The speed, from
0 to 1, is how fast the tool may go: from 250 mm/s to 5 m/s. Whichever limit comes first slows the whole move.

What it does on a page is a program, in `shared/robot/program.ts`. Like one in PolyScope X, it puts the moves, the
tool outputs and the logic in one place:

```ts
const bringDrawing = program(
  set(gripper, open),
  move(storage, { speed: asNeeded }),
  set(hand, holding),
  set(gripper, closedOnDrawing),
  move(card, { speed: asNeeded }),
  set(page, showing),
  set(hand, empty),
);

const logic = [
  when(wrongTool, fetchTool),
  when(tapped, goToTap),
  when(drawingToBring, bringDrawing),
  when(allDrawn, rest),
];
```

The first line of the logic that applies decides which program runs, many times a second, so a tap can interrupt a
drawing. A program that stops starts again from the top. `move` glides to a position and ends when it gets there.
`follow` stays with a position that keeps moving. Both can take a `speed` and an `acceleration`. A lint rule keeps `program.ts` to names in order, the types let
nothing but a program move the robot, and `program.spec.ts` needs a case for every program.

`shared/robot/` stands that robot on a page:

| File            | What it does                                                            |
| --------------- | ----------------------------------------------------------------------- |
| `browser.ts`    | Has it draw the one drawing on a page                                   |
| `robot.ts`      | Starts it on a page, which tells it what to draw                        |
| `stand.ts`      | Chooses the arm, the tools and the rules                                |
| `program.ts`    | What the robot does, and when                                           |
| `conditions.ts` | When each program runs                                                  |
| `positions.ts`  | The places a program moves to                                           |
| `outputs.ts`    | What a program sets, such as the gripper and the laser                  |
| `pace.ts`       | How fast each move goes, and how close is close enough                  |
| `cell.ts`       | What the program knows about the robot and the page                     |
| `routine.ts`    | Runs the program, one frame at a time                                   |
| `scene.ts`      | Says what the robot is shown: the page, the tool and what to draw       |
| `places.ts`     | Turns places on the page into targets for the robot                     |
| `writing.ts`    | Writes the name on the front page                                       |
| `words.ts`      | Finds the words on the page, so the robot fades where it is behind them |
| `mount.ts`      | Draws the gripper or the laser on the arm, and closes the jaws          |
| `cable.ts`      | Runs the laser's fiber cable down the arm                               |
| `beam.ts`       | Steers the beam through the lens                                        |
| `renderer.ts`   | Draws it all, as a scan made of points or a drawing made of edges       |

In the list, the robot draws every link on the screen from top to bottom, except one that only peeks in at the bottom.
A link that a visitor points at goes first. That is `next.ts`.

When nothing is left to draw, the robot rests where the words and links stay clear and its tool is in view. It goes
where a visitor taps, stays a second and returns to that place. `rest.spec.ts` checks this on every page with the
robot, on phones and desktops, so a new page is covered as soon as it has `robot: true`.

With the laser, the arm barely moves. The head hovers and its mirrors steer the beam, up to about 20 degrees to a side.
`beam.spec.ts` checks that, and that the arm stays slow and doesn't jerk.

On its way, the robot can pass behind words. Its dots and lines fade out around them, and `words.spec.ts` checks
that links keep the contrast that WCAG asks for.

On Bookmarks, the settings can show the links as a grid instead of a list. It is the same markup, laid out
by `grid.css`. The gripper brings each drawing on the screen to its tile, one by one, which is `delivery.ts`.
The laser etches them row by row, which is `sweep.ts`. When nothing is waiting, both follow the scroll handle,
unless the robot is too slow to get there in time. The topics fold into the settings once the page scrolls, and on a
phone also when the settings open. "Export bookmarks" is in the settings too, and flies from there to the bottom of the
page when a visitor gets there, which is `pull.ts`.

The page is a pane of glass and the robot stands behind it, so `camera.ts` can put a tool exactly on a link.

Each model lists its parts. A part starts with five counts: its corners, then its rubber, dark, metal and blue faces.
`mesh.ts` draws a thin line around the rubber seals and the blue caps.

The models in `public/models/` come from
[Universal Robots' ROS 2 description](https://github.com/UniversalRobots/Universal_Robots_ROS2_Description) and
[PickNik's Robotiq description](https://github.com/PickNikRobotics/ros2_robotiq_gripper). Their
[terms](public/models/LICENSE.txt) and [license](public/models/robotiq-2f-85-license.txt) cover them, not this
repository's license, and the legal page shows their copyright lines. The laser was made for this site. It is a
scanning head: mirrors inside steer the beam, so it can etch a drawing while the arm barely moves. The fiber cable
slides through the clamp on the forearm, so the loop at the wrist grows when the arm stretches.

### The settings

Every page has them at the top right, and Bookmarks has them in its search bar. `shared/settings/settings.ts` describes
each one, in the order they appear. The first option is the usual one:

```ts
const settings = {
  view: choice('View', option('dark', 'Scan, dark', moon), option('light', 'Drawing, light', sun)),
  tool: choice('Tool', option('laser', 'Laser'), option('gripper', 'Gripper')),
  speed: slider('Speed', { from: 0, to: 100, step: 5, usual: 100 }),
};
```

The switches, the address and the types all follow from that. The address keeps the settings that were changed, such as
`/bookmarks?layout=grid&view=light&topic=space`, so a refresh, a shared link or the next page looks the same. Nothing is
stored. `shared/settings/start.ts` asks the browser to wait for it before painting, so the page doesn't change color as
it loads.

What does the work is in `settings/`. Like `robot/`, it knows nothing about this site, and a lint rule keeps it that way:

| File          | What it does                                                |
| ------------- | ----------------------------------------------------------- |
| `settings.ts` | What a setting is made of: `choice`, `option` and `slider`  |
| `view.ts`     | Draws a switch for each one                                 |
| `switches.ts` | Tells a page what is chosen, and when that changes          |
| `remember.ts` | Keeps the changed settings in the address, and in the links |
| `address.ts`  | Reads and writes one name in the address                    |
| `panel.ts`    | Opens and closes the panel they are in                      |

## License

The code is [MIT](LICENSE), so take what is useful. My name, words and pictures are not part of that:
© 2026 Chris Savoia, all rights reserved. The arm is Universal Robots' and the gripper Robotiq's, as
described above, and the font has [its own license](public/fonts/LICENSE.txt).
