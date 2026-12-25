// Pure mathematical meadow terrain, winding dirt path, pond, and outer ridge perimeter.
// Shared identically by 3D mesh builders, physics grounding, grass scattering, and unit tests.

export const WORLD_RADIUS = 72;
export const PLAYABLE_RADIUS = 56;
export const POND_CENTER = { x: -16, z: -6 };
export const POND_RADIUS = 7.8;
export const STONE_CIRCLE_CENTER = { x: 2, z: -26 };
export const WATER_LEVEL = -0.35;

/**
 * Returns X center of the winding dirt path as a function of Z.
 * The path winds from foreground right (around z=22, x=4) past the hero toward
 * the stone circle atop the central grassy hill (z=-26, x=2).
 */
export function getPathCenterX(z: number): number {
  return 2.0 + Math.sin(z * 0.085 + 0.5) * 4.4 + Math.cos(z * 0.04) * 1.4;
}

/**
 * Returns 0 (off path) to 1 (center of dirt path).
 */
export function getPathFactor(x: number, z: number): number {
  if (z < -34 || z > 36) return 0;
  const centerX = getPathCenterX(z);
  const dx = Math.abs(x - centerX);

  // Secondary cross-path leading left toward the pond & hamlet
  let branchFactor = 0;
  if (x < 6 && x > -34) {
    const branchZ = -4 + Math.sin(x * 0.14) * 2.5 + 8;
    const dz = Math.abs(z - branchZ);
    const widthB = 2.6;
    if (dz < widthB) {
      const t = 1 - dz / widthB;
      branchFactor = t * t * (3 - 2 * t) * 0.92;
    }
  }

  const width = 2.85 + Math.sin(z * 0.19) * 0.35;
  let mainFactor = 0;
  if (dx < width) {
    const t = 1 - dx / width;
    mainFactor = t * t * (3 - 2 * t);
  }
  return Math.max(mainFactor, branchFactor);
}

/**
 * Returns 0 (outside pond) to 1 (center of pond basin).
 */
export function getPondFactor(x: number, z: number): number {
  const dx = x - POND_CENTER.x;
  const dz = z - POND_CENTER.z;
  const dist = Math.hypot(dx, dz * 1.12);
  if (dist >= POND_RADIUS) return 0;
  const t = 1 - dist / POND_RADIUS;
  return t * t * (3 - 2 * t);
}

/**
 * Smooth rolling meadow heightfield at (x, z).
 * Central hill rises gently beneath the standing stone circle.
 * Perimeter softly rolls into natural enclosing hills beyond PLAYABLE_RADIUS.
 */
export function getGroundHeight(x: number, z: number): number {
  const r = Math.hypot(x, z);

  // Gentle meadow undulation
  let h =
    Math.sin(x * 0.055) * Math.cos(z * 0.05) * 0.95 +
    Math.sin(x * 0.11 + z * 0.08) * 0.28 +
    Math.cos(x * 0.028 - z * 0.032) * 0.65;

  // Standing stone circle knoll (iconic landmark hill from Small Magic!)
  const hillDx = x - STONE_CIRCLE_CENTER.x;
  const hillDz = z - STONE_CIRCLE_CENTER.z;
  const hillDistSq = hillDx * hillDx + hillDz * hillDz;
  const stoneHill = 3.25 * Math.exp(-hillDistSq / 210);
  h += stoneHill;

  // Flatten the foreground duel/spawn meadow slightly for crisp readable combat
  const spawnDistSq = (x - 1) * (x - 1) + (z - 10) * (z - 10);
  const flatBlend = Math.exp(-spawnDistSq / 180);
  h = h * (1 - flatBlend * 0.65) + 0.18 * (flatBlend * 0.65);

  // Carve sunlit canal river winding east-west across the village midground
  const riverZ = -6.0 + Math.sin(x * 0.055 + 0.4) * 3.2;
  const rDist = Math.abs(z - riverZ);
  if (rDist < 7.2 && Math.abs(x) < 74) {
    const rt = 1 - rDist / 7.2;
    const rs = rt * rt * (3 - 2 * rt);
    h = h * (1 - rs) + (WATER_LEVEL - 0.95) * rs;
  }

  // Flat cobblestone quay embankment right under the colorful canal town houses
  if (x > -11 && x < 18 && z < riverZ - 5.2 && z > riverZ - 14.5) {
    h = h * 0.25 + (WATER_LEVEL + 0.65) * 0.75;
  }

  // Carve soft pond basin
  const pond = getPondFactor(x, z);
  if (pond > 0) {
    h = h * (1 - pond) + (WATER_LEVEL - 1.15) * pond;
  }

  // Natural rolling ridge barrier outside playable area
  if (r > PLAYABLE_RADIUS - 8) {
    const t = Math.min(1, (r - (PLAYABLE_RADIUS - 8)) / 24);
    const smooth = t * t * (3 - 2 * t);
    const ridgeNoise = 1 + 0.35 * Math.sin(Math.atan2(z, x) * 5 + 0.7);
    h += smooth * smooth * 14 * ridgeNoise;
  }

  // Smooth the dirt path surface slightly
  const path = getPathFactor(x, z);
  if (path > 0) {
    h -= path * 0.06;
  }

  return h;
}

/**
 * Estimates the outward terrain normal via central finite differences.
 */
export function getGroundNormal(x: number, z: number): { x: number; y: number; z: number } {
  const eps = 0.35;
  const hL = getGroundHeight(x - eps, z);
  const hR = getGroundHeight(x + eps, z);
  const hD = getGroundHeight(x, z - eps);
  const hU = getGroundHeight(x, z + eps);
  const nx = hL - hR;
  const ny = 2 * eps;
  const nz = hD - hU;
  const len = Math.hypot(nx, ny, nz) || 1;
  return { x: nx / len, y: ny / len, z: nz / len };
}

/**
 * Checks whether (x, z) is inside the playable meadow.
 */
export function clampToPlayableArea(
  x: number,
  z: number,
  margin = 1.5,
): { x: number; z: number; clamped: boolean } {
  const maxR = PLAYABLE_RADIUS - margin;
  const r = Math.hypot(x, z);
  if (r <= maxR) {
    return { x, z, clamped: false };
  }
  const scale = maxR / r;
  return { x: x * scale, z: z * scale, clamped: true };
}
