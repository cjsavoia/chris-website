import { type PerspectiveCamera, Vector3 } from 'three';

const wide = {
  target: new Vector3(0, 0.42, 0.02),
  from: new Vector3(0.88, 0.36, 0.3).normalize(),
  halfWidth: 0.72,
  halfHeight: 0.6,
};
const close = {
  from: new Vector3(0.9, 0.08, 0.36).normalize(),
  halfWidth: 0.27,
  halfHeight: 0.33,
};
const up = new Vector3(0, 1, 0);
const roomForWords = 900;

const distanceTo = (camera: PerspectiveCamera, halfWidth: number, halfHeight: number): number => {
  const slope = Math.tan((camera.fov * Math.PI) / 360);
  return Math.max(halfHeight / slope, halfWidth / (slope * camera.aspect));
};

export const leaveRoomForWords = (
  camera: PerspectiveCamera,
  { width, height }: { readonly width: number; readonly height: number },
): void => {
  if (width >= roomForWords) {
    camera.setViewOffset(width, height, -width * 0.17, 0, width, height);
  } else {
    camera.clearViewOffset();
  }
};

export const createShot = (camera: PerspectiveCamera) => {
  let closeness = 1;
  const target = new Vector3();
  const from = new Vector3();
  return (tool: Vector3, isShowing: boolean, orbit: number, seconds: number): void => {
    closeness += ((isShowing ? 1 : 0) - closeness) * (1 - Math.exp(-seconds * 1.9));
    const far = distanceTo(camera, wide.halfWidth, wide.halfHeight);
    const near = distanceTo(camera, close.halfWidth, close.halfHeight);
    target.lerpVectors(wide.target, tool, closeness);
    from.lerpVectors(wide.from, close.from, closeness).normalize().applyAxisAngle(up, orbit);
    camera.position.copy(target).addScaledVector(from, far + (near - far) * closeness);
    camera.lookAt(target);
  };
};
