import { must } from '../../shared/must.ts';
import type { Building } from './building.ts';
import { createGlobe, type Globe } from './globe/globe.ts';
import { loadRelief } from './globe/relief.ts';
import { createRidges } from './globe/ridges.ts';
import type { Tower } from './globe/towers.ts';
import { loadWorld } from './globe/world.ts';

type Earth<Target> = {
  readonly towers: () => readonly Tower<Target>[];
  readonly building: Building;
  readonly isPhone: () => boolean;
  readonly choose: (target: Target | undefined) => void;
  readonly moved: () => void;
};

const zoomStep = 2;

export const startEarth = async <Target>(
  stage: HTMLElement,
  { towers, building, isPhone, choose, moved }: Earth<Target>,
): Promise<Globe | undefined> => {
  const canvas = must(stage, 'canvas', HTMLCanvasElement);
  const picture = document.createElement('canvas');
  const gl = picture.getContext('webgl2', { preserveDrawingBuffer: true });
  const pen = canvas.getContext('2d');
  if (!(gl && pen)) {
    return;
  }
  stage.hidden = false;
  const world = await loadWorld('/images/world.svg');
  const relief = world && (await loadRelief('/images/relief.webp', world).catch(() => undefined));
  if (!(world && relief)) {
    stage.hidden = true;
    return;
  }
  const globe = createGlobe({
    canvas,
    pen,
    world,
    ridges: createRidges(picture, gl, relief),
    isPhone,
    towers,
    built: building.built,
    choose,
    moved,
  });
  const [out, closer] = stage.querySelectorAll('button');
  out?.addEventListener('click', () => globe.zoom(1 / zoomStep));
  closer?.addEventListener('click', () => globe.zoom(zoomStep));
  new ResizeObserver(() => requestAnimationFrame(globe.fit)).observe(canvas);
  return globe;
};
