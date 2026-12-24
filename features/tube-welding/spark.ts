import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Group,
  PointLight,
  Points,
  PointsMaterial,
  Sprite,
  SpriteMaterial,
} from 'three';

const count = 70;
const gravity = 1500;

const softDot = (): CanvasTexture => {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const pen = canvas.getContext('2d');
  const fade = pen?.createRadialGradient(64, 64, 0, 64, 64, 64);
  if (pen && fade) {
    for (const [stop, strength] of [
      [0, 1],
      [0.08, 0.8],
      [0.2, 0.28],
      [0.45, 0.07],
      [1, 0],
    ] as const) {
      fade.addColorStop(stop, `rgb(255 255 255 / ${strength})`);
    }
    pen.fillStyle = fade;
    pen.fillRect(0, 0, 128, 128);
  }
  return new CanvasTexture(canvas);
};

const glare = (map: CanvasTexture, color: string, size: number): Sprite => {
  const sprite = new Sprite(
    new SpriteMaterial({ map, color, blending: AdditiveBlending, depthTest: false, fog: false }),
  );
  sprite.scale.setScalar(size);
  return sprite;
};

export const createSpark = () => {
  const dot = softDot();
  const core = glare(dot, '#ffffff', 90);
  const halo = glare(dot, '#7cc6ff', 460);
  const plume = glare(dot, '#a8dcff', 70);
  const lamp = new PointLight('#bfe2ff', 0, 1.4, 1.6);
  lamp.position.set(0, -70, 60);

  const places = new Float32Array(count * 3);
  const speeds = new Float32Array(count * 3);
  const lives = new Float32Array(count);
  const shape = new BufferGeometry().setAttribute('position', new BufferAttribute(places, 3));
  const flecks = new Points(
    shape,
    new PointsMaterial({
      map: dot,
      color: '#ffc27a',
      size: 0.011,
      blending: AdditiveBlending,
      depthWrite: false,
      transparent: true,
    }),
  );
  flecks.frustumCulled = false;
  const body = new Group().add(core, halo, plume, lamp, flecks);

  const launch = (index: number): void => {
    const angle = Math.random() * Math.PI * 2;
    const out = 60 + Math.random() * 190;
    places.fill(0, index * 3, index * 3 + 3);
    speeds.set([Math.cos(angle) * out, Math.sin(angle) * out, 90 + Math.random() * 330], index * 3);
    lives[index] = 0.12 + Math.random() * 0.4;
  };

  const fly = (index: number, seconds: number, power: number): void => {
    lives[index] = (lives[index] ?? 0) - seconds;
    if ((lives[index] ?? 0) < 0) {
      places.fill(-1e5, index * 3, index * 3 + 3);
      if (Math.random() < power * 0.12) {
        launch(index);
      }
      return;
    }
    speeds[index * 3 + 2] = (speeds[index * 3 + 2] ?? 0) - gravity * seconds;
    for (let axis = index * 3; axis < index * 3 + 3; axis += 1) {
      places[axis] = (places[axis] ?? 0) + (speeds[axis] ?? 0) * seconds;
    }
  };

  const burn = (power: number, seconds: number): void => {
    const flicker = power * (0.82 + Math.random() * 0.36);
    core.material.opacity = Math.min(flicker, 1);
    halo.material.opacity = flicker * 0.55;
    plume.material.opacity = flicker * 0.4;
    plume.position.set((Math.random() - 0.5) * 5, (Math.random() - 0.5) * 5, 9 + Math.random() * 9);
    lamp.intensity = flicker * 1.1;
    for (let index = 0; index < count; index += 1) {
      fly(index, seconds, power);
    }
    shape.getAttribute('position').needsUpdate = true;
  };
  return { body, burn };
};
