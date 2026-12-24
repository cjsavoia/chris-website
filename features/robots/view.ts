import { type Html, html } from '../../shared/html.ts';

const tools = [
  'Welding torch',
  'Articulated gripper',
  'Parallel gripper',
  'Concentric gripper',
  'Vacuum cups',
  'Camera',
];

export const robots: Html = html`<section class="scene robots" id="robots" aria-labelledby="robots-title">
  <canvas aria-hidden="true"></canvas>
  <div class="scene-words">
    <h2 id="robots-title">The arm is half the robot</h2>
    <p>The tool on the end decides what it can do. Pick one and the arm goes to get it.</p>
    <div class="robots-tools" role="group" aria-label="Tools">${tools.map(
      (tool) => html`
      <button type="button" aria-pressed="false">${tool}</button>`,
    )}
    </div>
    <p class="caption">The arm is a UR5e with its real joints and proportions, from <a href="https://github.com/UniversalRobots/Universal_Robots_ROS2_Description">Universal Robots' open files</a>.</p>
  </div>
</section>`;
