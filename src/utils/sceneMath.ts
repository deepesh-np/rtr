export interface ScrollCameraPose {
  camX: number;
  camY: number;
  camZ: number;
  lookX: number;
  lookY: number;
  lookZ: number;
  gyroOffsetX: number;
  gyroOffsetY: number;
  latticeY: number;
  helixY: number;
  waveY: number;
}

export function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

/**
 * Computes smooth deterministic camera & 3D architectural sculpture transforms
 * from normalized scroll progress [0..1] and damped pointer offsets [-1..1].
 */
export function computeScrollCameraPose(
  scrollProgress: number,
  pointerX: number,
  pointerY: number,
  isNarrow: boolean
): ScrollCameraPose {
  const s = clamp01(scrollProgress);
  const px = Math.max(-1, Math.min(1, pointerX));
  const py = Math.max(-1, Math.min(1, pointerY));

  const sway = Math.sin(s * Math.PI * 2) * (isNarrow ? 0.35 : 0.9);
  const depthBreath = Math.sin(s * Math.PI) * 1.1;

  return {
    camX: px * (isNarrow ? 0.25 : 0.55) + sway * 0.45,
    camY: 0.35 - py * 0.28 - s * 10.5,
    camZ: (isNarrow ? 12.2 : 11.2) - depthBreath,
    lookX: px * 0.16,
    lookY: -s * 10.2,
    lookZ: -3.2,
    gyroOffsetX: (isNarrow ? 2.8 : 3.6) + s * 1.8,
    gyroOffsetY: (isNarrow ? 4.8 : 1.1) - s * 2.4,
    latticeY: -6.4 + (1 - s) * 1.0,
    helixY: -10.8 + (1 - s) * 1.2,
    waveY: -13.6 + s * 1.8,
  };
}

export interface ParticleStepResult {
  x: number;
  y: number;
  z: number;
}

/**
 * Advances a single ambient particle around its home coordinates while applying
 * gentle radial cursor deflection so the particle field visibly reacts to movement.
 */
export function stepInteractiveParticle(
  homeX: number,
  homeY: number,
  homeZ: number,
  phase: number,
  elapsed: number,
  cursorWorldX: number,
  cursorWorldY: number,
  influenceRadius = 3.8,
  pushStrength = 0.85
): ParticleStepResult {
  const driftX = homeX + Math.sin(elapsed * 0.32 + phase) * 0.38;
  const driftY = homeY + Math.cos(elapsed * 0.26 + phase * 1.37) * 0.34;
  const driftZ = homeZ + Math.sin(elapsed * 0.2 + phase * 0.83) * 0.28;

  const dx = driftX - cursorWorldX;
  const dy = driftY - cursorWorldY;
  const distSq = dx * dx + dy * dy;
  const maxSq = influenceRadius * influenceRadius;

  if (distSq > 0.0001 && distSq < maxSq) {
    const dist = Math.sqrt(distSq);
    const falloff = 1 - dist / influenceRadius;
    const force = falloff * falloff * pushStrength;
    return {
      x: driftX + (dx / dist) * force,
      y: driftY + (dy / dist) * force,
      z: driftZ + falloff * 0.45,
    };
  }

  return { x: driftX, y: driftY, z: driftZ };
}
