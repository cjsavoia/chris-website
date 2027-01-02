import { html } from '../../shared/html.ts';
import type { Pages } from '../../shared/page.ts';

export const pages: Pages = new Map([
  [
    '/legal',
    {
      title: 'Legal · Chris Savoia',
      description:
        'Who made the robot, the gripper, the map and the font on this site, and their terms.',
      main: html`
      <h1>Legal</h1>
      <p>Robot: UR10g-1750. © 2023 Universal Robots A/S. Use hereof is subject to Universal Robots A/S’ <a href="/models/LICENSE.txt">Terms and Conditions for Use of Graphical Documentation</a>.</p>
      <p>Gripper: Robotiq 2F-85, from a model © 2022 PickNik Robotics, under the <a href="/models/robotiq-2f-85-license.txt">BSD 3-Clause License</a>.</p>
      <p>Map: coasts and borders from <a href="https://www.naturalearthdata.com">Natural Earth</a> and the US Census Bureau, both in the public domain, by way of world-atlas and us-atlas, © 2013–2019 Michael Bostock, under the <a href="/models/world-atlas-license.txt">ISC License</a>. Mountains from three-globe, © 2019 Vasco Asturiano, under the <a href="/models/three-globe-license.txt">MIT License</a>.</p>
      <p>Streets, water and kinds of food and drink on the map: <a href="https://docs.overturemaps.org/attribution/">Overture Maps Foundation</a> and © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>, under the Open Database License.</p>
      <p>Font: Inter Tight, under the <a href="/fonts/LICENSE.txt">SIL Open Font License</a>.</p>
      <p><a href="/">Back to the homepage</a></p>
    `,
    },
  ],
]);
