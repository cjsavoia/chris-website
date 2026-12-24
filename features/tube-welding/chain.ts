import { InstancedMesh, Object3D } from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { materials } from '../../shared/machine/materials.ts';

const links = 46;
const pitch = 17;
const bendRadius = 34;
const anchor = -330;

const placeAlong = (distance: number, bendAt: number) => {
  const straight = bendAt - anchor;
  const bend = Math.PI * bendRadius;
  if (distance < straight) {
    return { x: anchor + distance, z: 0, turn: 0 };
  }
  if (distance < straight + bend) {
    const angle = (distance - straight) / bendRadius;
    return {
      x: bendAt + Math.sin(angle) * bendRadius,
      z: bendRadius - Math.cos(angle) * bendRadius,
      turn: -angle,
    };
  }
  return { x: bendAt - (distance - straight - bend), z: bendRadius * 2, turn: Math.PI };
};

export const createChain = (y: number, z: number) => {
  const body = new InstancedMesh(
    new RoundedBoxGeometry(pitch - 2, 38, 18, 2, 3),
    materials.trim,
    links,
  );
  body.castShadow = true;
  body.frustumCulled = false;
  const link = new Object3D();
  const length = links * pitch;

  const follow = (carriage: number): void => {
    const bendAt = (length - Math.PI * bendRadius + carriage + anchor) / 2;
    for (let index = 0; index < links; index += 1) {
      const place = placeAlong((index + 0.5) * pitch, bendAt);
      link.position.set(place.x, y, z + 10 + place.z);
      link.rotation.y = place.turn;
      link.updateMatrix();
      body.setMatrixAt(index, link.matrix);
    }
    body.instanceMatrix.needsUpdate = true;
  };
  return { body, follow };
};
