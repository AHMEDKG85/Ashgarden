import * as THREE from 'three';
import { getGroundHeight, WATER_LEVEL } from './terrain';
import { createCanalWaterTexture, createPlasterWallTexture } from './textures';

export interface CanalTownBlockAdder {
  (
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    mat: THREE.Material,
    ry?: number,
    temporary?: boolean,
  ): void;
}

export const CANAL_BRIDGE_X = -1.5;
export const CANAL_RIVER_Z_BASE = -6.0;

export function getRiverCenterZ(x: number): number {
  return CANAL_RIVER_Z_BASE + Math.sin(x * 0.055 + 0.4) * 3.2;
}

/**
 * Builds the sparkling turquoise canal river plane + animated texture handle.
 */
export function buildCanalRiver(anisotropy = 4): {
  group: THREE.Group;
  waterMesh: THREE.Mesh;
  foamMesh: THREE.Mesh;
  texture: THREE.CanvasTexture;
} {
  const group = new THREE.Group();
  const tex = createCanalWaterTexture(anisotropy);
  tex.repeat.set(9, 2);

  // Curved turquoise ribbon plane spanning the whole valley
  const segsX = 64;
  const width = 152;
  const riverDepth = 10.6;
  const geo = new THREE.PlaneGeometry(width, riverDepth, segsX, 4);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const zLocal = pos.getZ(i);
    const zWorld = getRiverCenterZ(x) + zLocal;
    pos.setZ(i, zWorld);
  }
  geo.computeVertexNormals();

  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x2fb3e8,
    map: tex,
    roughness: 0.14,
    metalness: 0.28,
    transparent: true,
    opacity: 0.9,
  });
  const waterMesh = new THREE.Mesh(geo, waterMat);
  waterMesh.position.y = WATER_LEVEL + 0.04;
  waterMesh.receiveShadow = true;
  group.add(waterMesh);

  // Subtle sunlit white foam ribbon along the canal center
  const foamGeo = new THREE.PlaneGeometry(width, 1.35, segsX, 1);
  foamGeo.rotateX(-Math.PI / 2);
  const fPos = foamGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < fPos.count; i++) {
    const x = fPos.getX(i);
    fPos.setZ(i, getRiverCenterZ(x) + fPos.getZ(i) + Math.sin(x * 0.25) * 0.9);
  }
  const foamMesh = new THREE.Mesh(
    foamGeo,
    new THREE.MeshBasicMaterial({
      color: 0xe6f7ff,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
    }),
  );
  foamMesh.position.y = WATER_LEVEL + 0.08;
  group.add(foamMesh);

  // Natural sandy-ochre embankment stone trim along north shore right beneath the houses
  const bankMat = new THREE.MeshStandardMaterial({
    color: 0xc2b293,
    roughness: 0.88,
    metalness: 0.04,
  });
  const bankGeo = new THREE.BoxGeometry(28, 1.1, 1.1);
  const bank = new THREE.Mesh(bankGeo, bankMat);
  bank.position.set(1.5, WATER_LEVEL + 0.25, getRiverCenterZ(1.5) - 5.1);
  bank.receiveShadow = true;
  group.add(bank);

  return { group, waterMesh, foamMesh, texture: tex };
}

/**
 * Builds puffy white 3D sunlit cumulus clouds drifting across the vivid cerulean sky.
 */
export function buildSunlitClouds(): THREE.Group {
  const group = new THREE.Group();
  const cloudMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.92,
    fog: false,
  });
  const shadowMat = new THREE.MeshBasicMaterial({
    color: 0xd9e8fb,
    transparent: true,
    opacity: 0.85,
    fog: false,
  });

  const configs = [
    { x: -68, y: 46, z: -98, s: 1.4 },
    { x: -16, y: 52, z: -112, s: 1.8 },
    { x: 38, y: 44, z: -102, s: 1.5 },
    { x: 86, y: 50, z: -92, s: 1.35 },
    { x: -96, y: 42, z: -60, s: 1.2 },
    { x: 108, y: 45, z: -55, s: 1.3 },
    { x: 8, y: 58, z: -135, s: 2.2 },
    { x: -45, y: 48, z: -128, s: 1.6 },
  ];

  configs.forEach((c) => {
    const cluster = new THREE.Group();
    const puffs = [
      { ox: 0, oy: 1.4, oz: 0, r: 5.5, top: true },
      { ox: -5.2, oy: 0.2, oz: 0.4, r: 4.1, top: false },
      { ox: 5.4, oy: 0.4, oz: -0.3, r: 4.4, top: true },
      { ox: -2.4, oy: 2.2, oz: -0.5, r: 3.9, top: true },
      { ox: 2.6, oy: 1.8, oz: 0.6, r: 3.6, top: false },
      { ox: 9.2, oy: -0.2, oz: 0.2, r: 3.2, top: false },
    ];
    puffs.forEach((p) => {
      const m = new THREE.Mesh(
        new THREE.IcosahedronGeometry(p.r * c.s, 1),
        p.top ? cloudMat : shadowMat,
      );
      m.position.set(p.ox * c.s, p.oy * c.s, p.oz * c.s);
      m.scale.set(1.25, 0.72, 0.85);
      cluster.add(m);
    });
    cluster.position.set(c.x, c.y, c.z);
    group.add(cluster);
  });

  return group;
}

/**
 * Helper to place a colorful stepped-gable Dutch/fantasy canal house made entirely of
 * destructible blocks so spells shatter facades, gables, roofs, and windows dramatically!
 */
function buildGableHouseBlocks(
  addBlock: CanalTownBlockAdder,
  cx: number,
  cz: number,
  width: number,
  depth: number,
  floors: number,
  wallMat: THREE.Material,
  trimMat: THREE.Material,
  roofMat: THREE.Material,
  windowMat: THREE.Material,
  doorMat: THREE.Material,
  awningMat: THREE.Material | null,
  rotY = 0,
): void {
  const baseY = Math.max(WATER_LEVEL + 0.62, getGroundHeight(cx, cz));
  const cos = Math.cos(rotY);
  const sin = Math.sin(rotY);
  const place = (lx: number, ly: number, lz: number, w: number, h: number, d: number, mat: THREE.Material) => {
    const wx = cx + lx * cos + lz * sin;
    const wz = cz - lx * sin + lz * cos;
    addBlock(wx, baseY + ly, wz, w, h, d, mat, rotY);
  };

  const floorH = 2.05;
  const wallThick = 0.75;
  const colW = width / 3;

  // Stone foundation plinth
  place(0, 0.42, 0, width + 0.45, 0.84, depth + 0.45, trimMat);

  // Main stories (split into 3 vertical piers front/back so pieces fly apart nicely!)
  for (let f = 0; f < floors; f++) {
    const fy = 0.84 + f * floorH + floorH * 0.5;
    for (let col = -1; col <= 1; col++) {
      const xOff = col * colW;
      // Front facade pier
      place(xOff, fy, depth * 0.5 - wallThick * 0.5, colW - 0.06, floorH - 0.06, wallThick, wallMat);
      // Back wall pier
      place(xOff, fy, -depth * 0.5 + wallThick * 0.5, colW - 0.06, floorH - 0.06, wallThick, wallMat);
    }
    // Side walls
    place(-width * 0.5 + wallThick * 0.5, fy, 0, wallThick, floorH - 0.06, depth - 1.3, wallMat);
    place(width * 0.5 - wallThick * 0.5, fy, 0, wallThick, floorH - 0.06, depth - 1.3, wallMat);

    // Cream limestone cornice ledge separating floors
    place(0, 0.84 + (f + 1) * floorH, 0, width + 0.25, 0.24, depth + 0.25, trimMat);

    // Front glowing windows or door on ground floor
    for (let col = -1; col <= 1; col++) {
      const xOff = col * colW;
      if (f === 0 && col === 0) {
        // Arched wooden front door
        place(xOff, 0.84 + 0.92, depth * 0.5 + 0.06, 1.05, 1.84, 0.24, doorMat);
      } else {
        // Mullioned window glass + cream frame lintel
        place(xOff, fy + 0.06, depth * 0.5 + 0.05, 0.86, 1.12, 0.16, windowMat);
        place(xOff, fy + 0.72, depth * 0.5 + 0.12, 1.05, 0.2, 0.24, trimMat);
      }
    }

    // Optional ground-floor cozy striped market awning
    if (f === 0 && awningMat) {
      place(0, 0.84 + 1.85, depth * 0.5 + 0.65, width * 0.82, 0.28, 1.15, awningMat);
    }
  }

  // Iconic Dutch Stepped Gable front crown + sloped dark slate roof blocks!
  const roofBaseY = 0.84 + floors * floorH;
  const steps = 4;
  for (let s = 0; s < steps; s++) {
    const sw = width * (1 - s * 0.24);
    const sh = 0.92;
    const sy = roofBaseY + 0.12 + s * sh + sh * 0.5;
    // Front stepped gable wall block
    place(0, sy, depth * 0.5 - 0.36, sw, sh - 0.04, 0.72, wallMat);
    // White-cream stepped cap molding on top edge
    place(0, sy + sh * 0.5, depth * 0.5 - 0.28, sw + 0.24, 0.22, 0.88, trimMat);
    // Pitched slate roof slab running back behind each gable step
    place(0, sy, -0.15, sw + 0.3, sh - 0.02, depth - 0.6, roofMat);
  }
  // Tiny attic oculus window near top of gable
  place(0, roofBaseY + 1.35, depth * 0.5 + 0.08, 0.74, 0.88, 0.18, windowMat);

  // Cute stone chimney rising out of the roof flank
  place(width * 0.32, roofBaseY + 2.6, -depth * 0.18, 0.85, 2.2, 0.85, trimMat);
}

/**
 * Populates the destructible Dutch/fantasy canal town (arched stone bridge + 3 iconic colorful
 * stepped-gable canal houses + 1 side cottage + market crates).
 */
export function buildCanalTownDestructibles(
  addBlock: CanalTownBlockAdder,
  stoneMat: THREE.Material,
  crateMat: THREE.Material,
  anisotropy = 4,
): void {
  const yellowWall = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: createPlasterWallTexture('#eab83e', anisotropy),
    roughness: 0.78,
  });
  const terracottaWall = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: createPlasterWallTexture('#d96f43', anisotropy),
    roughness: 0.8,
  });
  const tealWall = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: createPlasterWallTexture('#3b8d82', anisotropy),
    roughness: 0.78,
  });
  const creamWall = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: createPlasterWallTexture('#f0e5cc', anisotropy),
    roughness: 0.82,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0xf4ecd8,
    roughness: 0.72,
    metalness: 0.04,
  });
  const roofMat = new THREE.MeshStandardMaterial({
    color: 0x33465d,
    roughness: 0.74,
    metalness: 0.14,
  });
  const windowMat = new THREE.MeshStandardMaterial({
    color: 0x244668,
    emissive: 0x1a3654,
    emissiveIntensity: 0.35,
    roughness: 0.18,
    metalness: 0.72,
  });
  const doorMat = new THREE.MeshStandardMaterial({
    color: 0x6b3e26,
    roughness: 0.82,
  });
  const redAwningMat = new THREE.MeshStandardMaterial({
    color: 0xd9483b,
    roughness: 0.84,
  });
  const blueAwningMat = new THREE.MeshStandardMaterial({
    color: 0x2563eb,
    roughness: 0.84,
  });

  // 1. Destructible Arched Stone Bridge spanning the turquoise canal river!
  const bx = CANAL_BRIDGE_X;
  const bz = getRiverCenterZ(bx);
  const deckSegs = 6;
  const bridgeLen = 11.4;
  for (let i = 0; i < deckSegs; i++) {
    const t = i / (deckSegs - 1);
    const zOff = (t - 0.5) * bridgeLen;
    const archY = WATER_LEVEL + 1.05 + Math.sin(t * Math.PI) * 1.45;
    // Wide bridge roadway slab
    addBlock(bx, archY, bz + zOff, 4.4, 0.72, bridgeLen / deckSegs + 0.18, stoneMat, 0);
    // Low destructible side parapet walls
    addBlock(bx - 2.05, archY + 0.82, bz + zOff, 0.48, 0.95, bridgeLen / deckSegs + 0.08, trimMat, 0);
    addBlock(bx + 2.05, archY + 0.82, bz + zOff, 0.48, 0.95, bridgeLen / deckSegs + 0.08, trimMat, 0);
  }
  // Sturdy bridge abutment piers flanking the water
  [-4.6, 4.6].forEach((zOff) => {
    addBlock(bx - 1.8, WATER_LEVEL + 0.35, bz + zOff, 1.35, 1.9, 1.35, stoneMat, 0);
    addBlock(bx + 1.8, WATER_LEVEL + 0.35, bz + zOff, 1.35, 1.9, 1.35, stoneMat, 0);
  });

  // 2. Iconic Canal Town Row facing directly toward the player over the turquoise canal!
  // Warm Yellow Stepped-Gable House (Hero Center-Right)
  buildGableHouseBlocks(
    addBlock,
    6.4,
    getRiverCenterZ(6.4) - 9.2,
    5.8,
    5.2,
    3,
    yellowWall,
    trimMat,
    roofMat,
    windowMat,
    doorMat,
    redAwningMat,
    0.04,
  );

  // Terracotta Orange House (Center-Left beside the yellow house)
  buildGableHouseBlocks(
    addBlock,
    0.3,
    getRiverCenterZ(0.3) - 9.8,
    5.4,
    5.0,
    2,
    terracottaWall,
    trimMat,
    roofMat,
    windowMat,
    doorMat,
    blueAwningMat,
    0.02,
  );

  // Seafoam Teal House (Left canal flank framing the stone bridge)
  buildGableHouseBlocks(
    addBlock,
    -5.8,
    getRiverCenterZ(-5.8) - 9.4,
    5.6,
    5.0,
    3,
    tealWall,
    trimMat,
    roofMat,
    windowMat,
    doorMat,
    redAwningMat,
    -0.06,
  );

  // Cozy Cream Baker's Cottage on the East Meadow Flank
  buildGableHouseBlocks(
    addBlock,
    13.2,
    getRiverCenterZ(13.2) - 8.4,
    4.8,
    4.6,
    2,
    creamWall,
    trimMat,
    roofMat,
    windowMat,
    doorMat,
    blueAwningMat,
    -0.28,
  );

  // 3. Charming wooden market crates & barrels along the town plaza quay
  const quayCrates = [
    { x: 4.5, z: getRiverCenterZ(4.5) - 6.1 },
    { x: 8.6, z: getRiverCenterZ(8.6) - 6.0 },
    { x: -3.8, z: getRiverCenterZ(-3.8) - 6.2 },
    { x: 2.2, z: getRiverCenterZ(2.2) + 6.4 },
  ];
  quayCrates.forEach((qc) => {
    const cy = Math.max(WATER_LEVEL + 0.55, getGroundHeight(qc.x, qc.z));
    addBlock(qc.x, cy + 0.45, qc.z, 0.9, 0.9, 0.9, crateMat, 0.18);
    addBlock(qc.x + 1.0, cy + 0.42, qc.z + 0.12, 0.84, 0.84, 0.84, crateMat, -0.22);
    addBlock(qc.x + 0.48, cy + 1.28, qc.z + 0.06, 0.8, 0.8, 0.8, crateMat, 0.35);
  });
}
