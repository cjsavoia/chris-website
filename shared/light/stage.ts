export type Size = { readonly width: number; readonly height: number; readonly scale: number };

export type Scene = {
  readonly resize: (size: Size) => void;
  readonly draw: (seconds: number) => void;
};

const sharpest = 2;
const longestStep = 0.05;

export const isStill = matchMedia('(prefers-reduced-motion: reduce)');

export const stage = (canvas: HTMLCanvasElement, { resize, draw }: Scene): void => {
  let visible = false;
  let frame = 0;
  let before = 0;

  const loop = (now: number): void => {
    draw(Math.min((now - before) / 1000, longestStep));
    before = now;
    frame = visible ? requestAnimationFrame(loop) : 0;
  };

  new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? false;
    if (visible && frame === 0) {
      before = performance.now();
      frame = requestAnimationFrame(loop);
    }
  }).observe(canvas);

  new ResizeObserver(() => {
    const scale = Math.min(devicePixelRatio, sharpest);
    const { clientWidth: width, clientHeight: height } = canvas;
    resize({ width, height, scale });
    draw(0);
  }).observe(canvas);

  canvas.addEventListener('webglcontextlost', () => {
    canvas.hidden = true;
  });
};
