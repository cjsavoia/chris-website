# The map

## Add a place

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

## The map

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

## The Earth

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

`images/globe/world.svg` holds one path of straight lines in thousandths of a degree, with more detail near the places. It is
made from [world-atlas](https://github.com/topojson/world-atlas) and
[us-atlas](https://github.com/topojson/us-atlas), which repackage public domain maps from Natural Earth and the
US Census Bureau. `relief.webp` says how high the land is, and comes from
[three-globe](https://github.com/vasturiano/three-globe).
