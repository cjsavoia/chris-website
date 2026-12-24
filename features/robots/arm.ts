import { Euler, Group, Mesh, MeshStandardMaterial, type Object3D } from 'three';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { materials } from '../../shared/machine/materials.ts';
import { type Joints, ur5e } from './kinematics.ts';

type Mount = {
  readonly at: readonly [number, number, number];
  readonly turn: readonly [number, number, number];
};
type Segment = { readonly mesh: string; readonly joint: Mount; readonly shell: Mount };

const quarter = Math.PI / 2;
const half = Math.PI;

const segments: readonly Segment[] = [
  {
    mesh: 'shoulder',
    joint: { at: [0, 0, ur5e.shoulderHeight], turn: [0, 0, 0] },
    shell: { at: [0, 0, 0], turn: [0, 0, half] },
  },
  {
    mesh: 'upperarm',
    joint: { at: [0, 0, 0], turn: [quarter, 0, 0] },
    shell: { at: [0, 0, 0.138], turn: [quarter, 0, -quarter] },
  },
  {
    mesh: 'forearm',
    joint: { at: [-ur5e.upperArm, 0, 0], turn: [0, 0, 0] },
    shell: { at: [0, 0, 0.007], turn: [quarter, 0, -quarter] },
  },
  {
    mesh: 'wrist1',
    joint: { at: [-ur5e.forearm, 0, ur5e.wristOffset], turn: [0, 0, 0] },
    shell: { at: [0, 0, -0.127], turn: [quarter, 0, 0] },
  },
  {
    mesh: 'wrist2',
    joint: { at: [0, -ur5e.wristLength, 0], turn: [quarter, 0, 0] },
    shell: { at: [0, 0, -0.0997], turn: [0, 0, 0] },
  },
  {
    mesh: 'wrist3',
    joint: { at: [0, ur5e.flangeLength, 0], turn: [quarter, half, half] },
    shell: { at: [0, -0.0005, -0.0989], turn: [quarter, 0, 0] },
  },
];

const finishes: Record<string, MeshStandardMaterial> = {
  JointGrey: materials.joint,
  LinkGrey: materials.link,
  URBlue: materials.cap,
  Black: materials.trim,
};

const place = (object: Object3D, { at, turn }: Mount): Object3D => {
  object.position.set(...at);
  object.setRotationFromEuler(new Euler(...turn, 'ZYX'));
  return object;
};

const finish = (object: Object3D): void => {
  if (object instanceof Mesh && object.material instanceof MeshStandardMaterial) {
    object.material = finishes[object.material.name] ?? object.material;
    object.castShadow = true;
    object.receiveShadow = true;
  }
};

export type Arm = {
  readonly body: Group;
  readonly flange: Group;
  readonly pose: (joints: Joints) => void;
};

export const loadArm = async (): Promise<Arm> => {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const { scene } = await loader.loadAsync('/models/ur5e.glb');
  scene.traverse(finish);
  const shell = (name: string): Object3D => {
    const mesh = scene.getObjectByName(name);
    if (!mesh) {
      throw new Error(`The robot model has no part called ${name}.`);
    }
    return mesh;
  };

  const body = new Group();
  const base = shell('base');
  base.rotation.z = half;
  body.add(base);
  let parent = body;
  const turning = segments.map(({ mesh, joint, shell: offset }) => {
    const turned = new Group();
    turned.add(new Group().add(place(shell(mesh), offset)));
    parent.add(new Group().add(place(new Group().add(turned), joint)));
    parent = turned;
    return turned;
  });

  return {
    body,
    flange: parent,
    pose: (joints) => {
      for (const [index, joint] of turning.entries()) {
        joint.rotation.z = joints[index] ?? 0;
      }
    },
  };
};
