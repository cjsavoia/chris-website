import type { Spot, View } from './camera.ts';
import { type Joints, lengths } from './kinematics.ts';
import { add, axisOf, type Matrix, originOf, type Vector } from './matrix.ts';

type Label = { readonly reach: number; readonly end: number; readonly shift: Spot };

const labels: readonly [Label, ...Label[]] = [
  { reach: 0.2, end: 0, shift: { x: -136, y: 62 } },
  { reach: 0.34, end: 0.34, shift: { x: 8, y: -4 } },
  { reach: 0.34, end: 0.34, shift: { x: 8, y: -4 } },
  { reach: 0.2, end: 0.2, shift: { x: 8, y: -4 } },
  { reach: 0.2, end: 0.2, shift: { x: 8, y: -4 } },
  { reach: 0.03, end: 0, shift: { x: -40, y: -40 } },
];

const millimeters = (meters: number): string => (meters * 1000).toFixed(1);
const degrees = (angle: number): string =>
  `${((angle * 180) / Math.PI).toFixed(1).replace('-', '−')}°`;

const penFor = (canvas: HTMLCanvasElement, view: View): CanvasRenderingContext2D | null => {
  const pen = canvas.getContext('2d');
  const { color, fontFamily } = getComputedStyle(canvas);
  if (pen) {
    pen.setTransform(view.sharpness, 0, 0, view.sharpness, 0, 0);
    pen.strokeStyle = color;
    pen.fillStyle = color;
    pen.lineWidth = 0.75;
    pen.font = `13px ${fontFamily}`;
  }
  return pen;
};

export const point = (
  canvas: HTMLCanvasElement,
  view: View,
  poses: readonly Matrix[],
  to: Spot,
): void => {
  const [pen, tool] = [penFor(canvas, view), poses.at(-1)];
  if (pen && tool) {
    const from = view.toScreen(originOf(tool));
    pen.setLineDash([]);
    pen.beginPath();
    pen.moveTo(from.x, from.y);
    pen.lineTo(to.x, to.y);
    pen.stroke();
  }
};

export const annotate = (
  canvas: HTMLCanvasElement,
  view: View,
  poses: readonly Matrix[],
  angles: Joints,
  roomy: boolean,
): void => {
  const pen = penFor(canvas, view);
  if (!pen) {
    return;
  }

  const line = (from: Spot, to: Spot, dashes: readonly number[] = []) => {
    pen.setLineDash([...dashes]);
    pen.beginPath();
    pen.moveTo(from.x, from.y);
    pen.lineTo(to.x, to.y);
    pen.stroke();
  };

  const measure = (from: Vector, to: Vector, length: number) => {
    const [a, b] = [view.toScreen(from), view.toScreen(to)];
    const angle = Math.atan2(b.y - a.y, b.x - a.x);
    const flip = Math.cos(angle) < 0 ? Math.PI : 0;
    const [nx, ny] = [Math.sin(angle + flip), -Math.cos(angle + flip)];
    const gap = roomy ? 92 : 46;
    const lift = ({ x, y }: Spot, by: number): Spot => ({ x: x + nx * by, y: y + ny * by });
    line(lift(a, gap / 2), lift(a, gap + 8));
    line(lift(b, gap / 2), lift(b, gap + 8));
    line(lift(a, gap), lift(b, gap));
    for (const end of [a, b]) {
      const { x, y } = lift(end, gap);
      const [dx, dy] = [Math.cos(angle + 0.8) * 5, Math.sin(angle + 0.8) * 5];
      line({ x: x - dx, y: y - dy }, { x: x + dx, y: y + dy });
    }
    pen.save();
    pen.translate((a.x + b.x) / 2 + nx * (gap + 7), (a.y + b.y) / 2 + ny * (gap + 7));
    pen.rotate(angle + flip);
    pen.textAlign = 'center';
    pen.fillText(millimeters(length), 0, 0);
    pen.restore();
  };

  const [shoulder, elbow, wrist] = [2, 3, 4].map((index) =>
    originOf(poses[index] ?? new Float32Array(16)),
  );
  if (shoulder && elbow && wrist) {
    measure(shoulder, elbow, lengths.upperArm);
    measure(elbow, wrist, lengths.forearm);
  }
  for (const [index, pose] of (roomy ? poses.slice(1) : []).entries()) {
    const { reach, end, shift } = labels[index] ?? labels[0];
    const [center, axis] = [originOf(pose), axisOf(pose)];
    line(
      view.toScreen(add(center, axis, -reach)),
      view.toScreen(add(center, axis, reach)),
      [14, 4, 2, 4],
    );
    const { x, y } = view.toScreen(add(center, axis, end));
    pen.textAlign = 'left';
    pen.fillText(`q${index + 1}  ${degrees(angles[index] ?? 0)}`, x + shift.x, y + shift.y);
  }
};
