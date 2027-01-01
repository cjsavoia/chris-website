import { choice, option, slider } from '../../settings/settings.ts';
import type { Html } from '../html.ts';

const icon = (shape: string): Html => ({
  markup: `<svg viewBox="0 0 20 20" aria-hidden="true">${shape}</svg>`,
});
const moon = icon('<path d="M16.5 12A7 7 0 0 1 8 3.5a7 7 0 1 0 8.5 8.5Z"/>');
const sun = icon(
  '<circle cx="10" cy="10" r="3.25"/><path d="M10 2v1.5m0 13V18M2 10h1.5m13 0H18M4.3 4.3l1.1 1.1m9.2 9.2 1.1 1.1m0-11.4-1.1 1.1m-9.2 9.2-1.1 1.1"/>',
);
const listed = icon('<path d="M7 5h10M7 10h10M7 15h10M3 5h.01M3 10h.01M3 15h.01"/>');
const tiled = icon(
  '<rect x="3" y="3" width="5.5" height="5.5" rx="1"/><rect x="11.5" y="3" width="5.5" height="5.5" rx="1"/><rect x="3" y="11.5" width="5.5" height="5.5" rx="1"/><rect x="11.5" y="11.5" width="5.5" height="5.5" rx="1"/>',
);

export const settings = {
  view: choice('View', option('dark', 'Scan, dark', moon), option('light', 'Drawing, light', sun)),
  layout: choice('Layout', option('list', 'List', listed), option('grid', 'Grid', tiled)),
  tool: choice('Tool', option('laser', 'Laser'), option('gripper', 'Gripper')),
  speed: slider('Speed', { from: 0, to: 100, step: 5, usual: 100 }),
};
