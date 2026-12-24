import { whenNear } from '../../shared/light/near.ts';

const farthestOrbit = 0.9;

const section = document.querySelector('.tube-welding');
const canvas = section?.querySelector('canvas');
const slider = section?.querySelector('input');
const reading = section?.querySelector('output');
const axes = section?.querySelector('.tube-welding-axes');

const millimeters = (value: number): string => value.toFixed(1);

if (canvas && slider && reading && axes) {
  let orbit = 0;
  slider.addEventListener('input', () => {
    reading.value = `${slider.value} mm/s`;
  });
  canvas.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse' || event.buttons > 0) {
      const next = orbit - (event.movementX / canvas.clientWidth) * 2;
      orbit = Math.min(Math.max(next, -farthestOrbit), farthestOrbit);
    }
  });
  whenNear(canvas, async () => {
    const { startWelding } = await import('./scene.ts');
    startWelding(canvas, {
      speed: () => slider.valueAsNumber,
      orbit: () => orbit,
      report: ({ x, height, angle }) => {
        const turned = Math.floor(((angle * 180) / Math.PI) % 360);
        axes.textContent = `X ${millimeters(x)}  Y 0.0  Z ${millimeters(height)}  A ${turned}°`;
      },
    });
  });
}
