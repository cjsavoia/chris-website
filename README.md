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

| Command            | What it does                                                    |
| ------------------ | --------------------------------------------------------------- |
| `npm run fix`      | Fixes what the linters can, and removes comments                |
| `npm run lint`     | Lint, formatting, HTML, types and unused code                   |
| `npm test`         | The browser tests                                               |
| `npm run check`    | Both, exactly as GitHub runs them                               |
| `npm run pictures` | Takes the picture each city and country shows when it is shared |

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
| `picture` | Shows this picture when the page is shared, instead of the robot                       |
| `scripts` | Loads the `browser.ts` of the folders named here; `robot` draws the page's one drawing |

A page file can also export `under`, a page for each address below it. That is how every city and country on the map
gets one.

### Add a link

Add a row to `features/links/content.sql`: its title, its topic, the name of its drawing, a one-sentence
summary and its address. The page keeps the order of the rows, so put it near its neighbors. Postgres
refuses an address that isn't `https` or that carries a tracking code, and a summary that runs long.

The drawing is `features/links/images/<name>.svg`: one path of straight lines, 400 by 300, with a title that
says what it shows. The laser etches the lines in the order they come.

### Add a website

Add a row to `features/projects/content.sql`: its name, the name of its drawing, a one-sentence summary and its
address. The page keeps the order of the rows. The drawing goes in `features/projects/images/` and follows the
same rules as a link's. The tests read the rows, so they cover the new website without a change.

### The cards

Bookmarks and Projects are the same page with other rows. `shared/cards/` holds it: `cardsPage` in `view.ts` takes
a name, a subtitle, a noun to count with, the cards and, if they have any, the topics.

### Add a job

Add the place to `organization` in `features/experience/content.sql`, and each title held there to `role`, newest
first. Leave the last year empty while it lasts. The years set the bar over each job. Its drawing is
`features/experience/images/<name>.svg`, made like a link's, and the robot draws it like one.

### Change the contact card

Edit `features/contact/details.ts`, which the page and the card share. The picture is `features/contact/headshot.jpg`:
keep it small and square, without location or camera details.

### Add a place

1. Add a row to `features/map/content.sql`, such as this one:

   ```sql
   insert into place (area, name, kind, latitude, longitude, neighborhood, town, region, street, locality, copies, cuisine, description, note, closed) values
     ('Providence', 'Al Forno Restaurant', 'Food', 41.81732, -71.4006, 'Fox Point', null, null, '577 S Water St', 'Providence, RI 02903', 'Address', 'Italian', 'Italian restaurant, the birthplace of grilled pizza', 'Top Italian restaurant', false);
   ```

   Its `neighborhood` is one of its city's rows in `neighborhood`, and the database refuses any other. Outside the
   city, leave it `null` and give the `town`. A city's list is grouped by these. When a place closes, set `closed` to
   `true`: the row stays, and the place is gone from the site.

   `description` says what the place is, in a few plain words without a period. Write only what you can confirm, and
   keep it apart from `note`, which is Chris's own words. `street` and `locality` are the address that a visitor copies.
   Look it up, never guess it, and leave both `null` when no source gives one. `region` is only for a place in another
   state or county than its area.

   `cuisine` is for food and drinks, and is one of the words in `cuisines.ts`. It picks the icon on the card. Name what
   is served, not the style: a gastropub is `American` or `Irish`, and its `description` says that it is a gastropub. A
   new word needs an icon in `food-icons.ts`, or the types fail.

   `copies` says what a visitor copies to get there: `Address`, or `Name` when there is none, which copies the name and
   where it is. Use `Position` when a map would not find it by name, such as a boat ramp.

2. Run `uv run features/map/streets.py`, with [uv](https://docs.astral.sh/uv/), and commit what it makes. It takes
   about ten minutes. It finds the street the place is on, draws the map around it, and names the towns nearby.
3. If its city is new, add a row for it to `area`: what it is in, its country, whether it is a city, a region or an
   island, and the `part` of the list it belongs to. In the United States, `within` is its state. It is always somewhere
   people say they are going to: the database refuses a name like "Other towns". A smaller town joins the area it is part
   of, or gets a row of its own. A new country needs a row in `country`. Then run `npm run pictures` and commit its picture. Its page, such as `/map/providence`, makes itself.
4. A whole town is never a place. Add it to `town`, with `is_work` for one visited for work. It becomes a heading in its
   area's list, and a dot on the map.
5. For a big city, add the names people use for its parts to `neighborhood`, and check them in a second source. Add the
   few small streets that everyone knows to `landmark_street`.

The map shows only highways, state routes, main roads and water. A smaller street shows only with a place on it, or when
it is in `landmark_street`. `naming.spec.ts` fails when a place has no street or no name of a neighborhood or town near
it, and when a small street is there without a reason. Another test fails when a place is far from the rest of its area,
because a mistyped position is easy to miss.

A company or a military base visited for work has the kind `Work`. The rows are public, so a place never
says what the work was or where anyone lives.

### The map

A visitor chooses a city or a country first, then a kind of place. `features/map/`:

| File              | What it does                                                          |
| ----------------- | --------------------------------------------------------------------- |
| `groups.ts`       | Puts the places in their cities and countries                         |
| `view.ts`         | Writes the page of each one. They work without scripts                |
| `browser.ts`      | Puts the rest together, and moves between pages without loading them  |
| `load-listing.ts` | Gets every place from `/map`, so that a city's page can be small      |
| `listing.ts`      | Reads the places from the page, and shows the ones a visitor wants    |
| `choice.ts`       | The city or country a visitor chose                                   |
| `kinds.ts`        | The filters: cities first, then the kinds that are in the chosen city |
| `card.ts`         | What a place shows: Apple Maps, Google Maps and a link to share       |
| `building.ts`     | Lets the laser draw the land and the dots, from Boston outward        |
| `floating.ts`     | Pins the map, and knows what floats on it                             |
| `layout.css`      | The sizes of the map on a phone, at rest, scrolled and with a card    |
| `picking.ts`      | Opens a place or a town, and closes it                                |
| `swipe.ts`        | Closes the card with a swipe down                                     |
| `list-view.ts`    | Writes the list of cities and their places                            |
| `order.ts`        | Puts each part of the list in order, the most places first            |
| `world-parts.ts`  | Opens and closes the five parts of the list                           |
| `moves.ts`        | Goes to a city, a place or a search, and back                         |
| `steps.ts`        | The way back in the search bar, such as France › Paris                |
| `memory.ts`       | Brings back the list and the globe as a visitor left them             |
| `opening.ts`      | Has the robot etch the globe, and sends it away at the first choice   |
| `shades.ts`       | The color of each kind of place, on the map, the filters and the card |
| `food-icons.ts`   | The icon on the card of each kind of food and drinks                  |

### The Earth

It needs no map service, no key and no library. `features/map/globe/` draws it:

| File              | What it does                                                               |
| ----------------- | -------------------------------------------------------------------------- |
| `camera.ts`       | Looks at the Earth with north up, and leans in closer to the ground        |
| `ridges.ts`       | Draws the mountains as thin lines, one for each step in latitude, in WebGL |
| `shaders.ts`      | Lifts those lines by how high the land is                                  |
| `span.ts`         | Finds the part of the Earth in view, so that the rest is never drawn       |
| `close.ts`        | Draws the coasts around a region                                           |
| `tiles.ts`        | Loads the streets and the water in view                                    |
| `streets.ts`      | Draws them as thin lines, in WebGL                                         |
| `towers.ts`       | Puts a dot on each city, bigger with more places, and on each place        |
| `labels.ts`       | Has the names of neighborhoods, towns and streets                          |
| `street-names.ts` | Loads the names of the streets, only when a visitor is close               |
| `reading.ts`      | Puts areas first from far away, and places first from close by             |
| `names.ts`        | Writes the names that have room, areas in spaced capitals                  |
| `fit.ts`          | Picks the view of a city that has all its places in it                     |
| `flight.ts`       | Plans the turn from one city to the next, rising over the way between them |
| `touch.ts`        | Tells a drag, a pinch and a press apart                                    |
| `home.ts`         | Where the globe opens, and where the laser starts                          |
| `shift.ts`        | Keeps the middle of the map clear of the search bar                        |
| `street-view.ts`  | Knows from how far away each kind of street shows                          |
| `traveler.ts`     | Keeps where the visitor is                                                 |

The colors of the dots are in `shared/base.css`, and a test holds them apart, also for a color-blind visitor. Work has
its own, and hotels, shops and travel share a gray ring.

The laser draws the land and the dots once, when a visitor opens `/map`. A touch finishes it at once, and every dot is
there whenever it can't run: with less motion, with the gripper, or if the robot doesn't load.

`images/streets/` holds the main roads around every place in squares of a quarter of a degree, and the streets near it
that have a reason to be there in smaller ones. They come from OpenStreetMap by way of [Overture Maps](https://overturemaps.org), under the
[Open Database License](https://opendatacommons.org/licenses/odbl/). A visitor only loads the squares in view.

`world.svg` holds one path of straight lines in thousandths of a degree, with more detail near the places. It is
made from [world-atlas](https://github.com/topojson/world-atlas) and
[us-atlas](https://github.com/topojson/us-atlas), which repackage public domain maps from Natural Earth and the
US Census Bureau. `relief.webp` says how high the land is, and comes from
[three-globe](https://github.com/vasturiano/three-globe).

### The robot

The arm is a Universal Robots UR10g-1750 with a Robotiq 2F-85 gripper, a laser or a pen. It brings, etches or
writes a drawing, like a card's on Bookmarks or the name on the front page.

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
  when(nothingToDraw, rest),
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
| `room.ts`       | Decides which drawings the robot may start                              |
| `scene.ts`      | Says what the robot is shown: the page, the tool and what to draw       |
| `places.ts`     | Turns places on the page into targets for the robot                     |
| `writing.ts`    | Writes the name on the front page                                       |
| `words.ts`      | Finds the words on the page, so the robot fades where it is behind them |
| `mount.ts`      | Draws the gripper or the laser on the arm, and closes the jaws          |
| `cable.ts`      | Runs the laser's fiber cable down the arm                               |
| `beam.ts`       | Steers the beam through the lens                                        |
| `renderer.ts`   | Draws it all, as a scan made of points or a drawing made of edges       |

The robot only starts a drawing that is fully on the screen, clear of the search bar and the bottom edge. That rule is
in `room.ts`, and the program asks it before every drawing, so no page can skip it. `whole.spec.ts` checks it on every page
with a list of drawings, so a new list is covered as soon as it exists.

In the list, the robot draws the cards from top to bottom.
A card that a visitor points at goes first. That is `next.ts`.

When nothing is left to draw, the robot rests where the words and links stay clear and its tool is in view. It goes
where a visitor taps, stays a second and returns to that place. `rest.spec.ts` checks this on every page with the
robot, on phones and desktops, so a new page is covered as soon as it has `robot: true`.

With the laser, the arm barely moves. The head hovers and its mirrors steer the beam, up to about 20 degrees to a side.
`beam.spec.ts` checks that, and that the arm stays slow and doesn't jerk.

On its way, the robot can pass behind words. Its dots and lines fade out around them, and `words.spec.ts` checks
that links keep the contrast that WCAG asks for.

The settings can show the cards as a grid instead of a list. It is the same markup, laid out
by `grid.css`. The gripper brings each drawing on the screen to its tile, one by one, which is `delivery.ts`.
The laser etches them row by row, which is `sweep.ts`. When nothing is waiting, both follow the scroll handle,
unless the robot is too slow to get there in time. The topics fold into the settings once the page scrolls, and on a
phone also when the settings open. On Bookmarks, "Export bookmarks" is in the settings too, and flies from there to the bottom of the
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

Every page has them at the top right, and a page with a search bar has them in there. `shared/settings/settings.ts` describes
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
