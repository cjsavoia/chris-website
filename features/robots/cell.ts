import { Group } from 'three';
import { materials } from '../../shared/machine/materials.ts';
import { assembly, plate, rod } from '../../shared/machine/parts.ts';
import { articulatedGripper } from './articulated-gripper.ts';
import { concentricGripper } from './concentric-gripper.ts';
import { industrialCamera } from './industrial-camera.ts';
import type { Joints, Point } from './kinematics.ts';
import { reachDown } from './kinematics.ts';
import { parallelGripper } from './parallel-gripper.ts';
import { masterPlate, type Tool, toolPlate, toolPlateHeight } from './tool-changer.ts';
import { vacuumGripper } from './vacuum-gripper.ts';
import { weldingTorch } from './welding-torch.ts';

const millimeter = 0.001;
const rackRadius = 0.58;
const rackHeight = 0.34;
const rackStart = 0.62 * Math.PI;
const rackSpacing = 0.152 * Math.PI;

export type Station = {
  readonly tool: Tool;
  readonly holder: Group;
  readonly seat: Point;
};

const scaled = (group: Group): Group => {
  group.scale.setScalar(millimeter);
  return group;
};

const stand = (): Group => {
  const fork = plate(
    [
      [-52, -34],
      [36, -34],
      [36, 34],
      [-52, 34],
      [-52, 31],
      [0, 31],
      [0, -31],
      [-52, -31],
    ],
    5,
    materials.machined,
  );
  const height = rackHeight / millimeter;
  fork.position.set(18, 0, height - 13);
  return assembly(
    fork,
    rod(11, 0, height - 12, materials.aluminum, [66, 0]),
    rod(38, 0, 8, materials.aluminum, [66, 0]),
  );
};

export const createStations = (): readonly Station[] =>
  [
    weldingTorch,
    articulatedGripper,
    parallelGripper,
    concentricGripper,
    vacuumGripper,
    industrialCamera,
  ].map((makeTool, index) => {
    const tool = makeTool();
    tool.body.position.z = toolPlateHeight;
    const angle = rackStart + index * rackSpacing;
    const seat: Point = [Math.cos(angle) * rackRadius, Math.sin(angle) * rackRadius, rackHeight];
    return { tool, holder: scaled(assembly(toolPlate(), tool.body)), seat };
  });

export const createRack = (stations: readonly Station[]): Group => {
  const rack = new Group();
  for (const { seat } of stations) {
    const post = scaled(stand());
    post.position.set(seat[0], seat[1], 0);
    post.rotation.z = Math.atan2(seat[1], seat[0]);
    rack.add(post);
  }
  return rack;
};

export const createMaster = (): Group => scaled(masterPlate());

export const above = ([x, y, z]: Point, clearance: number): Joints => {
  const joints = reachDown([x, y, z + clearance]);
  if (!joints) {
    throw new Error('A tool station is out of reach of the robot.');
  }
  return joints;
};
