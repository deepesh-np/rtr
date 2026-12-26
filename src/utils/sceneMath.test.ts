import test from 'node:test';
import assert from 'node:assert/strict';
import { clamp01, computeScrollCameraPose, stepInteractiveParticle } from './sceneMath';

test('clamp01 bounds values within [0, 1] and handles NaN', () => {
  assert.equal(clamp01(-0.5), 0);
  assert.equal(clamp01(0.42), 0.42);
  assert.equal(clamp01(1.8), 1);
  assert.equal(clamp01(Number.NaN), 0);
});

test('computeScrollCameraPose descends smoothly across scroll progress', () => {
  const top = computeScrollCameraPose(0, 0, 0, false);
  const mid = computeScrollCameraPose(0.5, 0.4, -0.2, false);
  const bottom = computeScrollCameraPose(1, 0, 0, false);

  assert.ok(top.camY > mid.camY && mid.camY > bottom.camY);
  assert.ok(mid.camZ < top.camZ); // subtle breath forward at mid-page
  assert.ok(bottom.lookY < top.lookY);
  assert.ok(mid.gyroOffsetX > top.gyroOffsetX);
});

test('computeScrollCameraPose adapts camera distance for narrow mobile screens', () => {
  const desktop = computeScrollCameraPose(0, 0, 0, false);
  const mobile = computeScrollCameraPose(0, 0, 0, true);
  assert.ok(mobile.camZ > desktop.camZ);
  assert.ok(mobile.gyroOffsetY > desktop.gyroOffsetY);
});

test('stepInteractiveParticle deflects particles away from nearby cursor without affecting distant ones', () => {
  const near = stepInteractiveParticle(1, 0, 0, 0, 0, 0, 0, 4, 1.0);
  assert.ok(near.x > 1);
  assert.ok(near.z > 0);

  const far = stepInteractiveParticle(12, 8, -2, 0, 0, 0, 0, 4, 1.0);
  assert.equal(far.x, 12);
  assert.ok(Math.abs(far.y - (8 + 0.34)) < 0.0001);
  assert.equal(far.z, -2);
});
