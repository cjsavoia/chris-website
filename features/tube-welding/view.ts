import { type Html, html } from '../../shared/html.ts';

export const tubeWelding: Html = html`<section class="scene is-mirrored tube-welding" id="tube-welding" aria-labelledby="tube-welding-title">
  <canvas aria-hidden="true"></canvas>
  <div class="scene-words">
    <h2 id="tube-welding-title">A tube, a beam and four axes</h2>
    <p>X, Y and Z place the beam and hold it still while the tube turns under it. Go slower and more heat soaks into the steel, so the colors beside the weld spread.</p>
    <div class="tube-welding-speed">
      <label for="travel-speed">Travel speed</label>
      <output for="travel-speed">30 mm/s</output>
      <input id="travel-speed" type="range" min="12" max="60" step="1" value="30">
    </div>
    <p class="caption tube-welding-axes" aria-hidden="true"></p>
  </div>
</section>`;
