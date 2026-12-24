import { expect, test } from '@playwright/test';
import { Matrix4, Vector3 } from 'three';
import { type Joints, type Point, reachDown, ur5e } from './kinematics.ts';

const publishedLinks = (joints: Joints) =>
  [
    { d: ur5e.shoulderHeight, a: 0, twist: Math.PI / 2 },
    { d: 0, a: -ur5e.upperArm, twist: 0 },
    { d: 0, a: -ur5e.forearm, twist: 0 },
    { d: ur5e.wristOffset, a: 0, twist: Math.PI / 2 },
    { d: ur5e.wristLength, a: 0, twist: -Math.PI / 2 },
    { d: ur5e.flangeLength, a: 0, twist: 0 },
  ].map(({ d, a, twist }, index) =>
    new Matrix4()
      .makeRotationZ(joints[index] ?? 0)
      .multiply(new Matrix4().makeTranslation(a, 0, d))
      .multiply(new Matrix4().makeRotationX(twist)),
  );

test('the joint angles put the tool where it was sent, pointing down', () => {
  const targets: Point[] = [
    [0.36, 0, 0.6],
    [-0.3, 0.5, 0.36],
    [0.1, -0.55, 0.65],
  ];
  for (const target of targets) {
    const joints = reachDown(target);
    expect(joints, String(target)).toBeDefined();
    const flange = new Matrix4();
    for (const link of joints ? publishedLinks(joints) : []) {
      flange.multiply(link);
    }
    const place = new Vector3().setFromMatrixPosition(flange);
    const direction = new Vector3().setFromMatrixColumn(flange, 2);
    expect(place.distanceTo(new Vector3(...target))).toBeLessThan(1e-9);
    expect(direction.distanceTo(new Vector3(0, 0, -1))).toBeLessThan(1e-9);
  }
});

test('the arm refuses a point beyond its reach', () => {
  expect(reachDown([1.2, 0, 0.4])).toBeUndefined();
});

test('picking a tool puts it on the arm', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const robots = page.getByRole('region', { name: 'The arm is half the robot' });
  await robots.scrollIntoViewIfNeeded();
  await expect(robots.getByRole('button', { pressed: true })).toHaveText('Articulated gripper', {
    timeout: 20_000,
  });
  await robots.getByRole('button', { name: 'Vacuum cups' }).click();
  await expect(robots.getByRole('button', { pressed: true })).toHaveText('Vacuum cups');
});
