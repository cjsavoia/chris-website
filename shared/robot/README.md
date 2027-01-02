# The robot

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
[terms](../../public/models/LICENSE.txt) and [license](../../public/models/robotiq-2f-85-license.txt) cover them, not this
repository's license, and the legal page shows their copyright lines. The laser was made for this site. It is a
scanning head: mirrors inside steer the beam, so it can etch a drawing while the arm barely moves. The fiber cable
slides through the clamp on the forearm, so the loop at the wrist grows when the arm stretches.
