import { createDelivery } from '../../shared/cards/delivery.ts';
import { createNext } from '../../shared/cards/next.ts';
import { mouse } from '../../shared/media.ts';
import { must } from '../../shared/must.ts';
import { type Etching, loadEtching } from '../../shared/robot/etching.ts';
import { startRobot } from '../../shared/robot/robot.ts';

const readingLine = 0.5;
const jobs = [...must(document, '.jobs', HTMLElement).querySelectorAll('li')];
const etchings = new Map<HTMLElement, Etching>();

const nearestToEye = (): HTMLElement | undefined => {
  const distances = jobs.map((job) => {
    const { top, height } = must(job, '.drawing', HTMLElement).getBoundingClientRect();
    return Math.abs(top + height / 2 - innerHeight * readingLine);
  });
  return jobs[distances.indexOf(Math.min(...distances))];
};

const etchingOf = (job: HTMLElement | undefined) => job && etchings.get(job);
const all = () => [...etchings.values()];
const pointedAt = () =>
  etchingOf(mouse.matches ? jobs.find((job) => job.matches(':hover')) : undefined);
const deliver = createDelivery(all, pointedAt);
const nextDrawing = createNext(deliver, all, () => pointedAt() ?? etchingOf(nearestToEye()));

const arm = await startRobot(
  () => {
    const { next, hurry } = nextDrawing();
    return { picked: next, handle: undefined, hurry };
  },
  ({ tool }, before) => {
    if (tool !== before.tool) {
      etchingOf(nearestToEye())?.clear();
    }
  },
);
if (arm) {
  await Promise.all(
    jobs.map(async (job) => {
      const etching = await loadEtching(must(job, '.drawing', HTMLElement));
      if (etching) {
        etchings.set(job, etching);
      }
    }),
  );
  arm.wake();
  addEventListener('scroll', arm.wake, { passive: true });
  for (const job of jobs) {
    job.addEventListener('pointerenter', arm.wake);
  }
}
