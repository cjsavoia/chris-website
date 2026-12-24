import { Color, DoubleSide, MeshPhysicalMaterial, MeshStandardMaterial } from 'three';

const metal = (color: string, roughness: number) =>
  new MeshStandardMaterial({ color, roughness, metalness: 1 });

const plastic = (color: string, roughness: number) =>
  new MeshStandardMaterial({ color, roughness, metalness: 0 });

export const materials = {
  aluminum: metal('#c9d0d6', 0.34),
  machined: metal('#aab3bb', 0.24),
  stainless: metal('#d5dade', 0.2),
  steel: metal('#7d868e', 0.3),
  oxide: metal('#3a4046', 0.36),
  anodized: new MeshStandardMaterial({ color: '#30363b', roughness: 0.4, metalness: 0.7 }),
  copper: metal('#c9855c', 0.3),
  brass: metal('#cfae66', 0.28),
  chrome: metal('#f0f3f5', 0.06),
  housing: plastic('#2a2f34', 0.5),
  rubber: plastic('#141619', 0.82),
  silicone: plastic('#5e90b4', 0.55),
  hose: plastic('#5aa7dd', 0.35),
  orange: plastic('#e07a2c', 0.45),
  lime: plastic('#7fae5a', 0.45),
  fiber: plastic('#d9b23a', 0.45),
  cable: plastic('#1b1e21', 0.62),
  link: new MeshStandardMaterial({ color: '#c8ced3', roughness: 0.36, metalness: 0.45 }),
  joint: plastic('#5a6066', 0.42),
  cap: plastic('#7fb0cf', 0.38),
  trim: plastic('#1c1f22', 0.6),
  glass: new MeshPhysicalMaterial({
    color: '#0c1a2c',
    roughness: 0.03,
    metalness: 0,
    clearcoat: 1,
    iridescence: 1,
    iridescenceIOR: 1.8,
  }),
  led: new MeshStandardMaterial({
    color: '#f4f8fb',
    emissive: new Color('#bfe4ff'),
    emissiveIntensity: 1.5,
    roughness: 0.4,
    side: DoubleSide,
  }),
} as const;
