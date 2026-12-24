import { whenNear } from '../../shared/light/near.ts';

const canvas = document.querySelector<HTMLCanvasElement>('.pan canvas');

if (canvas) {
  whenNear(canvas, async () => {
    const { cook } = await import('./scene.ts');
    cook(canvas);
  });
}
