import { whenNear } from '../../shared/light/near.ts';

const farthestOrbit = 1.1;

const section = document.querySelector('.robots');
const canvas = section?.querySelector('canvas');
const buttons = [...(section?.querySelectorAll('button') ?? [])];

if (canvas) {
  let wanted = 1;
  let orbit = 0;
  let isTouring = true;

  buttons.forEach((button, index) => {
    button.addEventListener('click', () => {
      isTouring = false;
      wanted = index;
    });
  });
  canvas.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse' || event.buttons > 0) {
      const next = orbit - (event.movementX / canvas.clientWidth) * 2.4;
      orbit = Math.min(Math.max(next, -farthestOrbit), farthestOrbit);
    }
  });

  whenNear(canvas, async () => {
    const { startRobot } = await import('./scene.ts');
    await startRobot(canvas, {
      wanted: () => wanted,
      orbit: () => orbit,
      advance: () => {
        wanted = isTouring ? (wanted + 1) % buttons.length : wanted;
      },
      mark: (index) => {
        buttons.forEach((button, position) => {
          button.setAttribute('aria-pressed', String(position === index));
        });
      },
    });
  });
}
