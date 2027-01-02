import { must } from '../../shared/must.ts';
import { load } from '../../shared/robot/load.ts';
import type { Building } from './building.ts';
import { neighborhoodsPath } from './file-path.ts';
import { zoomStep } from './globe/close.ts';
import { createGlobe, type Globe } from './globe/globe.ts';
import { createLabels } from './globe/labels.ts';
import { loadRelief } from './globe/relief.ts';
import { createRidges } from './globe/ridges.ts';
import { createStreets } from './globe/streets.ts';
import { loadIndex } from './globe/tiles.ts';
import type { Tower } from './globe/towers.ts';
import { loadWorld } from './globe/world.ts';

type Earth<Target> = {
  readonly towers: () => readonly Tower<Target>[];
  readonly building: Building;
  readonly isPhone: () => boolean;
  readonly above: () => number;
  readonly floating: () => readonly Element[];
  readonly choose: (target: Target | undefined) => void;
  readonly moved: () => void;
  readonly out: () => boolean;
};

export const startEarth = async <Target>(
  stage: HTMLElement,
  { towers, building, isPhone, above, floating, choose, moved, out }: Earth<Target>,
): Promise<Globe | undefined> => {
  const canvas = must(stage, 'canvas', HTMLCanvasElement);
  const picture = document.createElement('canvas');
  const gl = picture.getContext('webgl2', { preserveDrawingBuffer: true });
  const pen = canvas.getContext('2d');
  if (!(gl && pen)) {
    return;
  }
  stage.hidden = false;
  const world = await loadWorld('/images/globe/world.svg');
  const relief = world && (await loadRelief('/images/relief.webp', world).catch(() => undefined));
  if (!(world && relief)) {
    stage.hidden = true;
    return;
  }
  const [index, neighborhoods] = await Promise.all([loadIndex(), load(neighborhoodsPath)]);
  let globe: Globe | undefined;
  globe = createGlobe({
    canvas,
    pen,
    world,
    ridges: createRidges(picture, gl, relief),
    streets: createStreets(index, () => globe?.repaint()),
    labels: createLabels(index, neighborhoods, () => globe?.repaint()),
    isPhone,
    above,
    floating,
    towers,
    reach: building.reach,
    choose,
    moved,
    out,
  });
  const [away, closer] = stage.querySelectorAll('button');
  away?.addEventListener('click', () => globe.zoom(1 / zoomStep));
  closer?.addEventListener('click', () => globe.zoom(zoomStep));
  new ResizeObserver(() => requestAnimationFrame(globe.fit)).observe(canvas);
  return globe;
};
