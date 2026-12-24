export type Size = { readonly width: number; readonly height: number; readonly scale: number };

export type Scene = {
  readonly resize: (size: Size) => void;
  readonly draw: (seconds: number) => void;
};

const sharpest = 2;
const coarsest = 0.75;
const slowFrame = 0.034;
const slowFramesAllowed = 24;
const heaviestFrame = 8;
const longestStep = 0.2;
const stillAnswer = 300;

export const isStill = matchMedia('(prefers-reduced-motion: reduce)');

export const stage = (canvas: HTMLCanvasElement, { resize, draw }: Scene): void => {
  let visible = false;
  let frame = 0;
  let before = 0;
  let answerUntil = 0;
  let slowFrames = 0;
  let scale = Math.min(devicePixelRatio, sharpest);

  const fit = (): void => {
    resize({ width: canvas.clientWidth, height: canvas.clientHeight, scale });
  };

  const keepUp = (seconds: number): void => {
    const lateness = Math.min(seconds / slowFrame, heaviestFrame);
    slowFrames = lateness > 1 ? slowFrames + lateness : Math.max(slowFrames - 1, 0);
    if (slowFrames > slowFramesAllowed && scale > coarsest) {
      slowFrames = 0;
      scale = Math.max(scale * 0.8, coarsest);
      fit();
    }
  };

  const loop = (now: number): void => {
    const seconds = Math.max(now - before, 0) / 1000;
    before = now;
    keepUp(seconds);
    draw(Math.min(seconds, longestStep));
    const isMoving = visible && (!isStill.matches || now < answerUntil);
    frame = isMoving ? requestAnimationFrame(loop) : 0;
  };

  const wake = (): void => {
    answerUntil = performance.now() + stillAnswer;
    if (visible && frame === 0) {
      before = performance.now();
      frame = requestAnimationFrame(loop);
    }
  };

  new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? false;
    wake();
  }).observe(canvas);
  isStill.addEventListener('change', wake);
  for (const touch of ['pointermove', 'click', 'input']) {
    canvas.closest('section')?.addEventListener(touch, wake);
  }

  new ResizeObserver(() => {
    fit();
    draw(0);
  }).observe(canvas);

  canvas.addEventListener('webglcontextlost', () => {
    canvas.hidden = true;
  });
};
