import { html } from '../shared/html.ts';
import type { Page } from '../shared/page.ts';

export const page: Page = {
  title: 'Legal · Chris Savoia',
  description: 'Who made the robot, the gripper and the font on this site, and their terms.',
  main: html`
      <div class="message">
        <h1>Legal</h1>
        <p>Robot: UR10g-1750. © 2023 Universal Robots A/S. Use hereof is subject to Universal Robots A/S’ <a href="/models/LICENSE.txt">Terms and Conditions for Use of Graphical Documentation</a>.</p>
        <p>Gripper: Robotiq 2F-85, from a model © 2022 PickNik Robotics, under the <a href="/models/robotiq-2f-85-license.txt">BSD 3-Clause License</a>.</p>
        <p>Font: Inter Tight, under the <a href="/fonts/LICENSE.txt">SIL Open Font License</a>.</p>
        <p><a href="/">Back to the homepage</a></p>
      </div>
    `,
};
