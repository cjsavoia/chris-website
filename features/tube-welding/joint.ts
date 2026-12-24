import {
  CanvasTexture,
  CylinderGeometry,
  Group,
  Mesh,
  MeshStandardMaterial,
  RepeatWrapping,
  SRGBColorSpace,
} from 'three';
import { oxideColor } from '../../shared/light/temper.ts';
import { tube } from './machine.ts';

const width = 150;
const tintedHalf = 44;
const around = 1440;
const along = 450;
const glowAround = 256;
const glowAlong = 64;
const steel = [213, 218, 222] as const;
const beadHalf = 2.5;
const turn = Math.PI * 2;

const createPen = (columns: number, rows: number, color: string): CanvasRenderingContext2D => {
  const canvas = document.createElement('canvas');
  canvas.width = columns;
  canvas.height = rows;
  const pen = canvas.getContext('2d');
  if (!pen) {
    throw new Error('The browser refused to draw the weld.');
  }
  pen.fillStyle = color;
  pen.fillRect(0, 0, columns, rows);
  return pen;
};

const createTexture = (pen: CanvasRenderingContext2D): CanvasTexture => {
  const texture = new CanvasTexture(pen.canvas);
  texture.wrapS = RepeatWrapping;
  texture.anisotropy = 8;
  return texture;
};

const hottest = 66;

const tinted = (heat: number): string => {
  const [red, green, blue] = oxideColor(heat * hottest);
  return `rgb(${steel[0] * red} ${steel[1] * green} ${steel[2] * blue})`;
};

const paintColumn = (
  color: CanvasRenderingContext2D,
  relief: CanvasRenderingContext2D,
  column: number,
  spread: number,
): void => {
  const first = Math.floor((0.5 - tintedHalf / width) * along);
  for (let row = first; row < along - first; row += 1) {
    const away = Math.abs(((row + 0.5) / along - 0.5) * width);
    const ripple = Math.sin((column + away ** 2 * 3.4) * 0.62);
    const isBead = away < beadHalf;
    const wander = Math.sin(column * 0.021) * 0.05 + Math.sin(column * 0.13) * 0.02;
    const heat = Math.exp(-(((away - beadHalf) / spread) ** 1.25)) * (1 + wander);
    const shade = 176 + ripple * 26;
    color.fillStyle = isBead ? `rgb(${shade} ${shade + 3} ${shade + 8})` : tinted(heat);
    color.fillRect(column, row, 1, 1);
    const crown = Math.sqrt(Math.max(1 - (away / beadHalf) ** 2, 0));
    relief.fillStyle = `rgb(0 ${128 + crown * 84 + (isBead ? ripple * 34 : 0)} 0)`;
    relief.fillRect(column, row, 1, 1);
  }
};

export type Joint = {
  readonly body: Group;
  readonly weld: (from: number, to: number, spread: number) => void;
  readonly glow: (at: number, heat: number) => void;
  readonly reset: () => void;
};

export const createJoint = (): Joint => {
  const base = `rgb(${steel.join(' ')})`;
  const color = createPen(around, along, base);
  const relief = createPen(around, along, 'rgb(0 128 0)');
  const hot = createPen(glowAround, glowAlong, '#000');
  const [colorMap, reliefMap, hotMap] = [color, relief, hot].map(createTexture);
  for (const map of [colorMap, hotMap]) {
    if (map) {
      map.colorSpace = SRGBColorSpace;
    }
  }
  const material = new MeshStandardMaterial({
    metalness: 1,
    roughness: 0.2,
    map: colorMap ?? null,
    bumpMap: reliefMap ?? null,
    bumpScale: 1.6,
    emissive: '#ffffff',
    emissiveIntensity: 3,
    emissiveMap: hotMap ?? null,
  });
  const radius = tube.radius + 0.1;
  const sleeve = new Mesh(new CylinderGeometry(radius, radius, width, 96, 1, true), material);
  sleeve.rotation.z = Math.PI / 2;

  const refresh = (): void => {
    for (const map of [colorMap, reliefMap]) {
      if (map) {
        map.needsUpdate = true;
      }
    }
  };
  const drawSeam = (): void => {
    color.fillStyle = 'rgb(52 60 68)';
    color.fillRect(0, along / 2 - 1, around, 2);
    refresh();
  };
  drawSeam();

  return {
    body: new Group().add(sleeve),
    weld: (from, to, spread) => {
      const last = Math.floor((to / turn) * around);
      for (let column = Math.floor((from / turn) * around); column < last; column += 1) {
        paintColumn(color, relief, ((column % around) + around) % around, spread);
      }
      refresh();
    },
    glow: (at, heat) => {
      hot.fillStyle = '#000';
      hot.fillRect(0, 0, glowAround, glowAlong);
      for (let step = 0; heat > 0.01 && step < 46; step += 1) {
        const left = heat * Math.exp(-step / 13);
        const column = ((at / turn) * glowAround - step + glowAround * 4) % glowAround;
        hot.fillStyle = `rgb(${255 * left ** 0.7} ${190 * left ** 1.7} ${120 * left ** 4})`;
        hot.fillRect(Math.floor(column), 31, 1.5, 2);
      }
      if (hotMap) {
        hotMap.needsUpdate = true;
      }
    },
    reset: () => {
      color.fillStyle = base;
      color.fillRect(0, 0, around, along);
      relief.fillStyle = 'rgb(0 128 0)';
      relief.fillRect(0, 0, around, along);
      drawSeam();
    },
  };
};
