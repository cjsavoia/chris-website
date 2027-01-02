import { must } from '../must.ts';

export type Words = { readonly image: HTMLCanvasElement; readonly version: number };
type Line = Pick<DOMRect, 'left' | 'top' | 'width' | 'height'>;

const pixelsPerPixel = 0.5;
const fading = { from: 17, to: 5, steps: 7 } as const;
const emptyEdge = 0.05;

const linesOf = (node: Node): readonly Line[] => {
  const range = document.createRange();
  range.selectNodeContents(node);
  return [...range.getClientRects()].map(({ left, top, width, height }) => ({
    left: left + scrollX,
    top: top + scrollY + height * emptyEdge,
    width,
    height: height * (1 - 2 * emptyEdge),
  }));
};

const findLines = (): readonly Line[] => {
  const words = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const lines: Line[] = [];
  while (words.nextNode()) {
    const { currentNode: node } = words;
    const parent = node.parentElement;
    if (
      node.textContent?.trim() &&
      !parent?.closest('.bar') &&
      parent?.checkVisibility({ visibilityProperty: true })
    ) {
      lines.push(...linesOf(node).filter(({ width }) => width > 1));
    }
  }
  return lines;
};

const draw = (pen: CanvasRenderingContext2D, lines: readonly Line[]) => {
  const { width, height } = pen.canvas;
  pen.setTransform(1, 0, 0, 1, 0, 0);
  pen.clearRect(0, 0, width, height);
  pen.scale(pixelsPerPixel, pixelsPerPixel);
  pen.translate(-scrollX, -scrollY);
  const inView = lines.filter(
    ({ top, height: tall }) =>
      top + tall + fading.from > scrollY && top - fading.from < scrollY + height / pixelsPerPixel,
  );
  for (let step = 1; step <= fading.steps; step += 1) {
    const share = (step - 1) / (fading.steps - 1);
    const pad = fading.from + (fading.to - fading.from) * share;
    pen.globalCompositeOperation = 'destination-out';
    pen.beginPath();
    for (const { left, top, width: wide, height: tall } of inView) {
      pen.roundRect(left - pad, top - pad / 2, wide + pad * 2, tall + pad, pad);
    }
    pen.globalAlpha = 1;
    pen.fill();
    pen.globalCompositeOperation = 'source-over';
    pen.globalAlpha = step / fading.steps;
    pen.fill();
  }
};

export const createWords = (changed: () => void) => {
  const image = document.createElement('canvas');
  const pen = image.getContext('2d');
  let lines: readonly Line[] | undefined;
  let version = 0;
  let scrolledTo = 0;

  const forget = () => {
    lines = undefined;
    requestAnimationFrame(changed);
  };
  new ResizeObserver(() => requestAnimationFrame(forget)).observe(document.body);
  new MutationObserver(forget).observe(must(document, 'main', HTMLElement), {
    attributeFilter: ['hidden'],
    subtree: true,
  });

  return ({ width, height }: { readonly width: number; readonly height: number }): Words => {
    const [wide, tall] = [width, height].map((size) => Math.ceil(size * pixelsPerPixel));
    const hasRoom = image.width === wide && image.height === tall;
    if (pen && !(lines && hasRoom && scrolledTo === scrollY)) {
      image.width = wide ?? 1;
      image.height = tall ?? 1;
      lines ??= findLines();
      scrolledTo = scrollY;
      version += 1;
      draw(pen, lines);
    }
    return { image, version };
  };
};
