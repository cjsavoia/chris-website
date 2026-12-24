import {
  ACESFilmicToneMapping,
  BackSide,
  type BufferGeometry,
  Color,
  DirectionalLight,
  Fog,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PCFShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  SphereGeometry,
  WebGLRenderer,
} from 'three';
import type { Size } from '../light/stage.ts';

type Mood = {
  readonly ground: string;
  readonly floor: string;
  readonly surroundings: number;
  readonly key: number;
};

export type Studio = {
  readonly scene: Scene;
  readonly camera: PerspectiveCamera;
  readonly renderer: WebGLRenderer;
  readonly key: DirectionalLight;
  readonly resize: (size: Size) => void;
  readonly render: () => void;
};

const softboxes = [
  { at: [0, 6, 1], size: [7, 3], strength: 9, color: '#ffffff' },
  { at: [-6, 2.5, 2], size: [2.2, 5], strength: 7, color: '#cfe8ff' },
  { at: [6, 2, -1], size: [1.2, 5], strength: 9, color: '#9fd4ff' },
  { at: [2, 1.5, 7], size: [3, 2], strength: 2.2, color: '#ffffff' },
  { at: [-2, 2, -7], size: [6, 1], strength: 6, color: '#b8dfff' },
] as const;

const glowing = (geometry: BufferGeometry, color: Color): Mesh =>
  new Mesh(geometry, new MeshBasicMaterial({ color }));

const surroundings = (): Scene => {
  const room = new Scene();
  const walls = glowing(new SphereGeometry(12, 32, 16), new Color('#24333f'));
  (walls.material as MeshBasicMaterial).side = BackSide;
  room.add(walls);
  for (const { at, size, strength, color } of softboxes) {
    const box = glowing(
      new PlaneGeometry(size[0], size[1]),
      new Color(color).multiplyScalar(strength),
    );
    box.position.set(at[0], at[1], at[2]);
    box.lookAt(0, 0, 0);
    room.add(box);
  }
  return room;
};

const createKey = (strength: number): DirectionalLight => {
  const key = new DirectionalLight('#f2f8ff', strength);
  key.position.set(1.6, 3.2, 1.8);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.radius = 5;
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.004;
  Object.assign(key.shadow.camera, { left: -1.4, right: 1.4, top: 1.4, bottom: -1.4, far: 8 });
  return key;
};

export const createStudio = (canvas: HTMLCanvasElement, mood: Mood): Studio => {
  const renderer = new WebGLRenderer({ canvas, antialias: true });
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;

  const scene = new Scene();
  scene.background = new Color(mood.ground);
  scene.fog = new Fog(mood.ground, 2.6, 6.5);
  scene.environment = new PMREMGenerator(renderer).fromScene(surroundings(), 0.02).texture;
  scene.environmentIntensity = mood.surroundings;

  const floor = new Mesh(
    new PlaneGeometry(20, 20),
    new MeshStandardMaterial({ color: mood.floor, roughness: 0.42, metalness: 0.5 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  const key = createKey(mood.key);
  scene.add(floor, key);

  const camera = new PerspectiveCamera(32, 1, 0.05, 30);
  return {
    scene,
    camera,
    renderer,
    key,
    resize: ({ width, height, scale }) => {
      renderer.setPixelRatio(scale);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    },
    render: () => renderer.render(scene, camera),
  };
};
