export type Lettering = {
  readonly picture: HTMLCanvasElement;
  readonly words: Float32Array;
};

export const drawLettering = (
  heading: HTMLElement,
  plate: HTMLElement,
  scale: number,
): Lettering => {
  const area = plate.getBoundingClientRect();
  const picture = document.createElement('canvas');
  picture.width = Math.round(area.width * scale);
  picture.height = Math.round(area.height * scale);
  const pen = picture.getContext('2d');
  const style = getComputedStyle(heading);
  const words = [...heading.querySelectorAll('span')];
  if (!pen) {
    return { picture, words: new Float32Array(8) };
  }
  pen.scale(scale, scale);
  pen.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  pen.textBaseline = 'alphabetic';
  const spacing = Number.parseFloat(style.letterSpacing);

  const boxes = words.flatMap((word) => {
    const box = word.getBoundingClientRect();
    const text = word.textContent.toUpperCase();
    const { fontBoundingBoxAscent: above, fontBoundingBoxDescent: below } = pen.measureText(text);
    const left = box.left - area.left;
    const baseline = box.top - area.top + (box.height - above - below) / 2 + above;
    let along = left;
    for (const [index, letter] of [...text].entries()) {
      pen.fillText(letter, along, baseline);
      const next = text[index + 1] ?? '';
      along += pen.measureText(letter + next).width - pen.measureText(next).width + spacing;
    }
    return [
      left / area.width,
      1 - (baseline + below) / area.height,
      along / area.width,
      1 - (baseline - above) / area.height,
    ];
  });
  return { picture, words: new Float32Array(boxes) };
};
