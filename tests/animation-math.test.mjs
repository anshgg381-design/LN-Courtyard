import test from 'node:test';
import assert from 'node:assert/strict';
import motion from '../js/animation-math.js';

test('computeScrollProgress normalizes scroll ratio into [0, 1]', () => {
  assert.equal(motion.computeScrollProgress(0, 2000, 1000), 0);
  assert.equal(motion.computeScrollProgress(500, 2000, 1000), 0.5);
  assert.equal(motion.computeScrollProgress(1200, 2000, 1000), 1);
  assert.equal(motion.computeScrollProgress(100, 800, 900), 0);
});

test('computeTiltAngles returns bounded perspective tilt at center and corners', () => {
  const rect = { left: 100, top: 100, width: 200, height: 200 };
  assert.deepEqual(motion.computeTiltAngles(200, 200, rect, 6), { rotateX: 0, rotateY: 0 });
  assert.deepEqual(motion.computeTiltAngles(300, 100, rect, 6), { rotateX: 6, rotateY: 6 });
  assert.deepEqual(motion.computeTiltAngles(100, 300, rect, 6), { rotateX: -6, rotateY: -6 });
});

test('computeMagneticOffset bounds magnetic button pull cleanly', () => {
  const rect = { left: 0, top: 0, width: 100, height: 50 };
  assert.deepEqual(motion.computeMagneticOffset(50, 25, rect, 6), { x: 0, y: 0 });
  assert.deepEqual(motion.computeMagneticOffset(100, 50, rect, 6), { x: 6, y: 6 });
});

test('lerp smoothly interpolates cursor coordinates', () => {
  assert.equal(motion.lerp(0, 100, 0.2), 20);
  assert.equal(motion.lerp(50, 100, 1), 100);
});
