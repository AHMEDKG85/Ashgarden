import * as THREE from 'three';

export interface WizardRig {
  group: THREE.Group;
  body: THREE.Group;
  head: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  staffTip: THREE.Object3D;
  staffGlow: THREE.Mesh;
  wardMesh: THREE.Mesh;
  contactShadow: THREE.Mesh;
}

export interface BossRig {
  group: THREE.Group;
  torso: THREE.Group;
  sunHead: THREE.Group;
  haloRingA: THREE.Mesh;
  haloRingB: THREE.Mesh;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  contactShadow: THREE.Mesh;
}

/**
 * Builds the iconic stylized Small Magic wizard:
 * Deep indigo-violet sleeveless tunic & baggy trousers, leather waist wraps,
 * pale cloth forearm/shin wraps, sculpted topknot head, and ornate gnarled
 * curved wooden staff topped with a glowing amber loop ring.
 */
export function createWizardRig(
  options: {
    robeColor?: number;
    accentColor?: number;
    staffOrbColor?: number;
    isRival?: boolean;
    shadowTex: THREE.Texture;
  },
): WizardRig {
  const robeHex = options.robeColor ?? 0x423874;
  const accentHex = options.accentColor ?? 0xc89a4b;
  const orbHex = options.staffOrbColor ?? 0xffb347;
  const isRival = options.isRival ?? false;

  const group = new THREE.Group();
  const body = new THREE.Group();
  group.add(body);

  const robeMat = new THREE.MeshStandardMaterial({
    color: robeHex,
    roughness: 0.82,
    metalness: 0.04,
  });
  const robeDarkMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(robeHex).multiplyScalar(0.68),
    roughness: 0.88,
    metalness: 0.02,
  });
  const beltMat = new THREE.MeshStandardMaterial({
    color: 0x362a24,
    roughness: 0.72,
    metalness: 0.08,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: accentHex,
    roughness: 0.32,
    metalness: 0.75,
  });
  const wrapMat = new THREE.MeshStandardMaterial({
    color: isRival ? 0x6b5b6e : 0xd6cfc2,
    roughness: 0.85,
    metalness: 0.0,
  });
  const skinMat = new THREE.MeshStandardMaterial({
    color: isRival ? 0x9b8698 : 0xd9a88c,
    roughness: 0.72,
    metalness: 0.02,
  });
  const bootMat = new THREE.MeshStandardMaterial({
    color: 0x262229,
    roughness: 0.65,
    metalness: 0.12,
  });
  const woodMat = new THREE.MeshStandardMaterial({
    color: 0x6e472c,
    roughness: 0.82,
    metalness: 0.05,
  });

  // Soft contact shadow grounded under feet
  const contactShadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.9, 20),
    new THREE.MeshBasicMaterial({
      map: options.shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.65,
    }),
  );
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.03;
  group.add(contactShadow);

  // Legs (baggy trousers + shin wraps + boots)
  const makeLeg = (xOffset: number): THREE.Group => {
    const leg = new THREE.Group();
    leg.position.set(xOffset, 0.86, 0);

    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.21, 0.52, 8), robeDarkMat);
    thigh.position.y = -0.22;
    thigh.castShadow = true;
    leg.add(thigh);

    const wrap = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.095, 0.34, 8), wrapMat);
    wrap.position.y = -0.6;
    wrap.castShadow = true;
    leg.add(wrap);

    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.32), bootMat);
    boot.position.set(0, -0.79, 0.06);
    boot.castShadow = true;
    leg.add(boot);

    return leg;
  };

  const leftLeg = makeLeg(-0.2);
  const rightLeg = makeLeg(0.2);
  body.add(leftLeg, rightLeg);

  // Torso tunic & layered waist sash
  const tunicSkirt = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.38, 0.34, 10), robeMat);
  tunicSkirt.position.y = 0.84;
  tunicSkirt.castShadow = true;
  body.add(tunicSkirt);

  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.275, 0.265, 0.24, 10), beltMat);
  belt.position.y = 1.06;
  belt.castShadow = true;
  body.add(belt);

  // Ribbed dark leather belt rings
  for (let i = -1; i <= 1; i++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.268, 0.022, 6, 14), i === 0 ? goldMat : beltMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 1.06 + i * 0.075;
    body.add(ring);
  }

  const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.25, 0.48, 10), robeMat);
  chest.position.y = 1.38;
  chest.castShadow = true;
  body.add(chest);

  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.055, 8, 14), robeDarkMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 1.58;
  body.add(collar);

  const trim = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.025, 6, 14), goldMat);
  trim.rotation.x = Math.PI / 2;
  trim.position.y = 1.56;
  body.add(trim);

  // Stylized Head (with subtle topknot / rival hood)
  const head = new THREE.Group();
  head.position.set(0, 1.84, 0);
  body.add(head);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 12), skinMat);
  skull.scale.set(0.95, 1.08, 1.02);
  skull.castShadow = true;
  head.add(skull);

  if (isRival) {
    // Hooded dark rival mage silhouette
    const hood = new THREE.Mesh(new THREE.ConeGeometry(0.31, 0.56, 10), robeMat);
    hood.position.set(0, 0.16, -0.06);
    hood.rotation.x = -0.22;
    hood.castShadow = true;
    head.add(hood);

    const visor = new THREE.Mesh(new THREE.SphereGeometry(0.19, 10, 10), new THREE.MeshBasicMaterial({ color: 0x16121d }));
    visor.position.set(0, 0.01, 0.09);
    head.add(visor);

    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xf472b6 });
    const lEye = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 6), eyeMat);
    lEye.position.set(-0.07, 0.03, 0.24);
    const rEye = lEye.clone();
    rEye.position.x = 0.07;
    head.add(lEye, rEye);
  } else {
    // Iconic sculpted wizard ears, topknot bun & sage beard
    const earGeo = new THREE.ConeGeometry(0.06, 0.16, 6);
    const lEar = new THREE.Mesh(earGeo, skinMat);
    lEar.position.set(-0.22, 0.0, -0.02);
    lEar.rotation.z = Math.PI / 2 + 0.25;
    const rEar = new THREE.Mesh(earGeo, skinMat);
    rEar.position.set(0.22, 0.0, -0.02);
    rEar.rotation.z = -Math.PI / 2 - 0.25;
    head.add(lEar, rEar);

    const hairMat = new THREE.MeshStandardMaterial({ color: 0x6f7a98, roughness: 0.78 });
    const topknot = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8), hairMat);
    topknot.position.set(0, 0.22, -0.06);
    head.add(topknot);

    const bun = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.02, 6, 10), goldMat);
    bun.position.set(0, 0.18, -0.05);
    bun.rotation.x = Math.PI / 2;
    head.add(bun);

    const beard = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.28, 7), hairMat);
    beard.position.set(0, -0.18, 0.13);
    beard.rotation.x = Math.PI - 0.18;
    head.add(beard);
  }

  // Arms
  const makeArm = (xOffset: number): THREE.Group => {
    const arm = new THREE.Group();
    arm.position.set(xOffset, 1.5, 0);

    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.115, 8, 8), robeDarkMat);
    shoulder.castShadow = true;
    arm.add(shoulder);

    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.36, 8), skinMat);
    upper.position.y = -0.2;
    upper.castShadow = true;
    arm.add(upper);

    const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.07, 0.32, 8), wrapMat);
    forearm.position.y = -0.5;
    forearm.castShadow = true;
    arm.add(forearm);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), skinMat);
    hand.position.y = -0.68;
    arm.add(hand);

    return arm;
  };

  const leftArm = makeArm(-0.37);
  const rightArm = makeArm(0.37);
  body.add(leftArm, rightArm);

  // Ornate curved wooden wizard staff attached to right hand
  const staffGroup = new THREE.Group();
  staffGroup.position.set(0.02, -0.66, 0.1);
  staffGroup.rotation.x = Math.PI / 2 - 0.2;
  rightArm.add(staffGroup);

  const staffCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.85, 0),
    new THREE.Vector3(0.02, -0.1, 0),
    new THREE.Vector3(-0.04, 0.65, 0.04),
    new THREE.Vector3(0.08, 1.25, 0.02),
    new THREE.Vector3(0.02, 1.62, -0.02),
  ]);
  const staffShaft = new THREE.Mesh(new THREE.TubeGeometry(staffCurve, 18, 0.036, 7, false), woodMat);
  staffShaft.castShadow = true;
  staffGroup.add(staffShaft);

  // Iconic amber-gold staff head loop (matching Small Magic's hero silhouette!)
  const loopRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.18, 0.032, 8, 18),
    new THREE.MeshStandardMaterial({
      color: orbHex,
      emissive: orbHex,
      emissiveIntensity: 0.75,
      roughness: 0.28,
      metalness: 0.6,
    }),
  );
  loopRing.position.set(0.02, 1.78, 0);
  loopRing.rotation.y = Math.PI / 3;
  staffGroup.add(loopRing);

  const staffGlow = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.095, 0),
    new THREE.MeshBasicMaterial({ color: orbHex }),
  );
  staffGlow.position.set(0.02, 1.78, 0);
  staffGroup.add(staffGlow);

  const staffTip = new THREE.Object3D();
  staffTip.position.set(0.02, 1.82, 0.12);
  staffGroup.add(staffTip);

  // Ward shield bubble (hidden unless casting Ward / RMB)
  const wardMesh = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.75, 1),
    new THREE.MeshBasicMaterial({
      color: 0xfde68a,
      wireframe: true,
      transparent: true,
      opacity: 0.6,
    }),
  );
  const wardInner = new THREE.Mesh(
    new THREE.SphereGeometry(1.7, 16, 12),
    new THREE.MeshBasicMaterial({
      color: 0xe6cf8b,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );
  wardMesh.add(wardInner);
  wardMesh.position.y = 1.15;
  wardMesh.visible = false;
  group.add(wardMesh);

  return {
    group,
    body,
    head,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    staffTip,
    staffGlow,
    wardMesh,
    contactShadow,
  };
}

/**
 * Builds Hyperion, the Sun That Walks — the iconic cracked black-stone colossus
 * with a blazing miniature solar head and rotating molten rings.
 */
export function createHyperionRig(options: {
  obsidianMap: THREE.Texture;
  obsidianEmissiveMap: THREE.Texture;
  shadowTex: THREE.Texture;
}): BossRig {
  const group = new THREE.Group();

  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: options.obsidianMap,
    emissive: new THREE.Color(0xff7700),
    emissiveMap: options.obsidianEmissiveMap,
    emissiveIntensity: 1.45,
    roughness: 0.72,
    metalness: 0.25,
  });
  const goldArmorMat = new THREE.MeshStandardMaterial({
    color: 0xd49b38,
    roughness: 0.28,
    metalness: 0.85,
  });
  const sunMat = new THREE.MeshBasicMaterial({
    color: 0xffe484,
  });

  const contactShadow = new THREE.Mesh(
    new THREE.CircleGeometry(3.8, 24),
    new THREE.MeshBasicMaterial({
      map: options.shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.75,
    }),
  );
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.06;
  group.add(contactShadow);

  const makeLeg = (x: number): THREE.Group => {
    const leg = new THREE.Group();
    leg.position.set(x, 3.2, 0);
    const thigh = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.0, 1.15), stoneMat);
    thigh.position.y = -1.0;
    thigh.castShadow = true;
    const shin = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.6, 1.45), stoneMat);
    shin.position.set(0, -2.5, 0.1);
    shin.castShadow = true;
    const knee = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), goldArmorMat);
    knee.position.set(0, -1.85, 0.66);
    leg.add(thigh, shin, knee);
    return leg;
  };

  const leftLeg = makeLeg(-1.1);
  const rightLeg = makeLeg(1.1);
  group.add(leftLeg, rightLeg);

  const torso = new THREE.Group();
  torso.position.set(0, 3.2, 0);
  group.add(torso);

  const pelvis = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.0, 1.6), stoneMat);
  pelvis.position.y = 0.4;
  pelvis.castShadow = true;
  torso.add(pelvis);

  const chest = new THREE.Mesh(new THREE.BoxGeometry(3.8, 2.9, 2.2), stoneMat);
  chest.position.y = 2.25;
  chest.castShadow = true;
  torso.add(chest);

  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.75, 1), sunMat);
  core.position.set(0, 2.35, 1.1);
  torso.add(core);

  // Towering brass pauldrons
  const lPauldron = new THREE.Mesh(new THREE.DodecahedronGeometry(1.15, 0), goldArmorMat);
  lPauldron.position.set(-2.35, 3.35, 0);
  lPauldron.castShadow = true;
  const rPauldron = lPauldron.clone();
  rPauldron.position.x = 2.35;
  torso.add(lPauldron, rPauldron);

  // Massive stone arms
  const makeArm = (x: number): THREE.Group => {
    const arm = new THREE.Group();
    arm.position.set(x, 3.1, 0);
    const upper = new THREE.Mesh(new THREE.BoxGeometry(1.05, 2.2, 1.05), stoneMat);
    upper.position.y = -1.1;
    upper.castShadow = true;
    const fist = new THREE.Mesh(new THREE.BoxGeometry(1.38, 1.85, 1.38), stoneMat);
    fist.position.y = -2.9;
    fist.castShadow = true;
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.14, 6, 8), goldArmorMat);
    band.rotation.x = Math.PI / 2;
    band.position.y = -2.0;
    arm.add(upper, fist, band);
    return arm;
  };
  const leftArm = makeArm(-2.45);
  const rightArm = makeArm(2.45);
  torso.add(leftArm, rightArm);

  // Blazing miniature Sun head with rotating solar rings
  const sunHead = new THREE.Group();
  sunHead.position.set(0, 4.95, 0);
  torso.add(sunHead);

  const sunSphere = new THREE.Mesh(new THREE.IcosahedronGeometry(1.02, 2), sunMat);
  sunHead.add(sunSphere);

  const sunCorona = new THREE.Mesh(
    new THREE.SphereGeometry(1.35, 16, 12),
    new THREE.MeshBasicMaterial({
      color: 0xff8c1a,
      transparent: true,
      opacity: 0.35,
      depthWrite: false,
    }),
  );
  sunHead.add(sunCorona);

  const haloRingA = new THREE.Mesh(
    new THREE.TorusGeometry(1.68, 0.09, 8, 28),
    new THREE.MeshBasicMaterial({ color: 0xfde047 }),
  );
  sunHead.add(haloRingA);

  const haloRingB = new THREE.Mesh(
    new THREE.TorusGeometry(2.12, 0.06, 8, 28),
    new THREE.MeshBasicMaterial({ color: 0xfb923c, transparent: true, opacity: 0.85 }),
  );
  haloRingB.rotation.x = Math.PI / 3;
  sunHead.add(haloRingB);

  return {
    group,
    torso,
    sunHead,
    haloRingA,
    haloRingB,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    contactShadow,
  };
}

/**
 * Painted Ghibli-style broadleaf tree with rounded sunlit emerald & chartreuse crown.
 */
export function createBroadleafTree(
  barkMat: THREE.Material,
  scale = 1,
  seed = 0,
): THREE.Group {
  const tree = new THREE.Group();

  const trunkHeight = 3.2 * scale;
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22 * scale, 0.42 * scale, trunkHeight, 7),
    barkMat,
  );
  trunk.position.y = trunkHeight * 0.5;
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  tree.add(trunk);

  // Branch nubs
  for (let b = 0; b < 3; b++) {
    const angle = seed + (b * Math.PI * 2) / 3;
    const branch = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08 * scale, 0.16 * scale, 1.45 * scale, 5),
      barkMat,
    );
    branch.position.set(Math.cos(angle) * 0.45 * scale, trunkHeight * 0.85, Math.sin(angle) * 0.45 * scale);
    branch.rotation.z = -Math.cos(angle) * 0.6;
    branch.rotation.x = Math.sin(angle) * 0.6;
    tree.add(branch);
  }

  // Lush layered organic foliage puffs (smooth painted Ghibli emerald & sunlit chartreuse)
  const palette = seed % 2 === 0 ? [0x1c5922, 0x2c7e2a, 0x4aa82d, 0x82cc34] : [0x194e25, 0x2a712c, 0x52a32b, 0x90d036];
  const puffs = [
    { x: 0, y: 4.5, z: 0, r: 2.38, c: palette[1] },
    { x: 1.4, y: 3.9, z: 0.75, r: 1.62, c: palette[2] },
    { x: -1.45, y: 3.85, z: 0.55, r: 1.58, c: palette[0] },
    { x: 0.4, y: 4.0, z: -1.4, r: 1.62, c: palette[0] },
    { x: -0.75, y: 5.5, z: -0.2, r: 1.58, c: palette[3] },
    { x: 0.9, y: 5.4, z: 0.35, r: 1.48, c: palette[3] },
    { x: 0.0, y: 6.25, z: 0.0, r: 1.32, c: palette[3] },
    { x: -1.0, y: 4.65, z: 1.1, r: 1.15, c: palette[2] },
    { x: 1.1, y: 4.85, z: -0.85, r: 1.18, c: palette[2] },
  ];

  puffs.forEach((p) => {
    const mat = new THREE.MeshStandardMaterial({
      color: p.c,
      roughness: 0.92,
      metalness: 0.0,
      flatShading: false,
    });
    const puff = new THREE.Mesh(new THREE.IcosahedronGeometry(p.r * scale, 2), mat);
    puff.position.set(p.x * scale, p.y * scale, p.z * scale);
    puff.scale.set(1.08, 0.88, 1.02);
    puff.castShadow = true;
    puff.receiveShadow = true;
    tree.add(puff);
  });

  return tree;
}

/**
 * Dark evergreen silhouette pine tree matching the midground pines on Small Magic's title screen.
 */
export function createPineTree(barkMat: THREE.Material, scale = 1): THREE.Group {
  const tree = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18 * scale, 0.32 * scale, 2.4 * scale, 7),
    barkMat,
  );
  trunk.position.y = 1.2 * scale;
  tree.add(trunk);

  const tierColors = [0x1b362d, 0x214236, 0x284e3f, 0x305d49];
  for (let i = 0; i < 4; i++) {
    const r = (2.15 - i * 0.42) * scale;
    const h = (2.7 - i * 0.25) * scale;
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(r, h, 10),
      new THREE.MeshStandardMaterial({
        color: tierColors[i],
        roughness: 0.95,
        metalness: 0.0,
        flatShading: false,
      }),
    );
    cone.position.y = (2.3 + i * 1.48) * scale;
    cone.castShadow = true;
    tree.add(cone);
  }
  return tree;
}

function createVoidEyeTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 512, 512);

  // Soft outer luminous nebula halo
  const outer = ctx.createRadialGradient(256, 256, 62, 256, 256, 250);
  outer.addColorStop(0.0, 'rgba(0,0,0,1)');
  outer.addColorStop(0.32, 'rgba(0,0,0,1)');
  outer.addColorStop(0.41, 'rgba(255,252,235,0.96)');
  outer.addColorStop(0.49, 'rgba(248,224,142,0.82)');
  outer.addColorStop(0.60, 'rgba(130,192,255,0.52)');
  outer.addColorStop(0.76, 'rgba(65,105,215,0.22)');
  outer.addColorStop(1.0, 'rgba(0,0,0,0)');
  ctx.fillStyle = outer;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle swirling iris filament wisps around the event horizon
  ctx.save();
  ctx.translate(256, 256);
  for (let i = 0; i < 64; i++) {
    const a = (i / 64) * Math.PI * 2;
    const len = 100 + ((i * 37) % 58);
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(255,248,220,0.45)' : 'rgba(165,215,255,0.34)';
    ctx.lineWidth = 1.6 + (i % 3);
    ctx.beginPath();
    ctx.arc(0, 0, len, a, a + 0.34 + (i % 4) * 0.08);
    ctx.stroke();
  }
  ctx.restore();

  // Crisp pure abyssal pupil
  ctx.beginPath();
  ctx.arc(256, 256, 86, 0, Math.PI * 2);
  ctx.fillStyle = '#000000';
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createStarMistStreakTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 512, 128);

  // Horizontal bright milky-way band slicing across the black hole
  const grad = ctx.createLinearGradient(0, 64, 512, 64);
  grad.addColorStop(0, 'rgba(120,180,255,0)');
  grad.addColorStop(0.18, 'rgba(210,238,255,0.58)');
  grad.addColorStop(0.5, 'rgba(255,255,255,0.96)');
  grad.addColorStop(0.82, 'rgba(210,238,255,0.58)');
  grad.addColorStop(1, 'rgba(120,180,255,0)');

  for (let i = 0; i < 42; i++) {
    const x = 35 + ((i * 73) % 442);
    const y = 64 + Math.sin(i * 1.9) * 18 + ((i * 29) % 24) - 12;
    const r = 14 + (i % 5) * 9;
    const puff = ctx.createRadialGradient(x, y, 2, x, y, r);
    puff.addColorStop(0, 'rgba(255,255,255,0.72)');
    puff.addColorStop(0.5, 'rgba(195,228,255,0.28)');
    puff.addColorStop(1, 'rgba(140,195,255,0)');
    ctx.fillStyle = puff;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = grad;
  ctx.globalAlpha = 0.45;
  ctx.fillRect(0, 48, 512, 32);

  // Tiny bright stars sprinkled inside streak
  ctx.globalAlpha = 0.9;
  for (let i = 0; i < 60; i++) {
    const x = (i * 97) % 512;
    const y = 24 + ((i * 43) % 80);
    ctx.fillStyle = i % 4 === 0 ? '#fde68a' : '#f0f9ff';
    ctx.fillRect(x, y, 2, 2);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Detailed anime-accurate Sukuna's Malevolent Shrine:
 * Multi-tiered crimson-black pagoda with upturned eaves, glowing cyan inner sanctuary,
 * gaping fanged skull-mouth doorway, towering curved demonic horns, horned skull mound,
 * glossy dark-water reflection mirror, inverted reflected shrine, and blood-crimson sky dome.
 */
export function createShrineMonument(): THREE.Group {
  const root = new THREE.Group();

  const buildShrineBody = (opacity = 1, flipY = false): THREE.Group => {
    const g = new THREE.Group();
    const isRefl = opacity < 0.99;

    const crimsonMat = new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      emissive: 0x991b1b,
      emissiveIntensity: isRefl ? 0.55 : 1.05,
      roughness: 0.42,
      transparent: isRefl,
      opacity,
    });
    const darkRoofMat = new THREE.MeshStandardMaterial({
      color: 0x16070c,
      emissive: 0x450a0a,
      emissiveIntensity: isRefl ? 0.35 : 0.72,
      roughness: 0.55,
      transparent: isRefl,
      opacity,
    });
    const boneMat = new THREE.MeshStandardMaterial({
      color: 0xe6dfd1,
      emissive: 0x3b2c2a,
      emissiveIntensity: 0.25,
      roughness: 0.65,
      transparent: isRefl,
      opacity,
    });
    const cyanGlowMat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: isRefl,
      opacity: isRefl ? opacity * 0.8 : 1,
    });
    const voidMouthMat = new THREE.MeshBasicMaterial({
      color: 0x09040a,
      transparent: isRefl,
      opacity,
    });

    // Raised stone & crimson dais base
    const base = new THREE.Mesh(new THREE.BoxGeometry(9.6, 1.3, 6.2), darkRoofMat);
    base.position.y = 0.65;
    g.add(base);
    const baseTrim = new THREE.Mesh(new THREE.BoxGeometry(10.1, 0.28, 6.7), crimsonMat);
    baseTrim.position.y = 1.32;
    g.add(baseTrim);

    // Inner glowing cyan-teal sanctuary chamber (matches top-right panel of user reference!)
    const sanctuary = new THREE.Mesh(new THREE.BoxGeometry(5.6, 3.6, 3.6), cyanGlowMat);
    sanctuary.position.set(0, 3.25, -0.3);
    g.add(sanctuary);

    // Four stout vermilion corner pillars
    const pillarGeo = new THREE.CylinderGeometry(0.36, 0.44, 4.1, 10);
    [
      [-3.15, 1.9],
      [3.15, 1.9],
      [-3.15, -1.9],
      [3.15, -1.9],
    ].forEach(([px, pz]) => {
      const p = new THREE.Mesh(pillarGeo, crimsonMat);
      p.position.set(px, 3.4, pz);
      g.add(p);
    });

    // Gaping fanged skull-mouth doorway archway on the front face
    const mouthArch = new THREE.Mesh(
      new THREE.TorusGeometry(2.15, 0.42, 8, 20, Math.PI),
      darkRoofMat,
    );
    mouthArch.position.set(0, 2.55, 2.05);
    g.add(mouthArch);

    const mouthBack = new THREE.Mesh(new THREE.BoxGeometry(4.2, 3.2, 0.5), voidMouthMat);
    mouthBack.position.set(0, 2.95, 1.65);
    g.add(mouthBack);

    // Upper & lower ivory fang teeth ringing the shrine maw
    const toothGeo = new THREE.ConeGeometry(0.21, 0.72, 6);
    for (let i = -3; i <= 3; i++) {
      const upperTooth = new THREE.Mesh(toothGeo, boneMat);
      upperTooth.rotation.x = Math.PI;
      upperTooth.position.set(i * 0.56, 4.25 - Math.abs(i) * 0.08, 2.05);
      g.add(upperTooth);

      const lowerTooth = new THREE.Mesh(toothGeo, boneMat);
      lowerTooth.position.set(i * 0.56, 1.78, 2.05);
      g.add(lowerTooth);
    }

    // Glowing cyan spirit eyes peeking inside the dark doorway
    const spiritCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.65, 1), cyanGlowMat);
    spiritCore.position.set(0, 3.2, 1.92);
    g.add(spiritCore);

    // Lower ornate sweeping crimson-black pagoda roof
    const roof1 = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.68, 7.6), crimsonMat);
    roof1.position.y = 5.45;
    g.add(roof1);
    const roof1Ridge = new THREE.Mesh(new THREE.BoxGeometry(12.8, 0.48, 8.2), darkRoofMat);
    roof1Ridge.position.y = 5.9;
    g.add(roof1Ridge);

    // Upturned curved eave tips
    [-6.2, 6.2].forEach((ex) => {
      const eave = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.42, 7.8), darkRoofMat);
      eave.position.set(ex, 6.25, 0);
      eave.rotation.z = ex > 0 ? 0.36 : -0.36;
      g.add(eave);
    });

    // Upper tier chamber with glowing cyan lattice window
    const tier2 = new THREE.Mesh(new THREE.BoxGeometry(6.4, 1.9, 4.2), darkRoofMat);
    tier2.position.y = 6.95;
    g.add(tier2);
    const tier2Glow = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.9, 4.35), cyanGlowMat);
    tier2Glow.position.y = 7.0;
    g.add(tier2Glow);

    // Upper curved roof
    const roof2 = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.72, 6.1), crimsonMat);
    roof2.position.y = 8.15;
    g.add(roof2);
    const roof2Top = new THREE.Mesh(new THREE.BoxGeometry(10.4, 0.52, 6.4), darkRoofMat);
    roof2Top.position.y = 8.65;
    g.add(roof2Top);

    // Iconic towering curved demonic bull horns crowning the shrine roof
    [-3.1, -1.65, 1.65, 3.1].forEach((hx, idx) => {
      const outer = idx === 0 || idx === 3;
      const horn = new THREE.Mesh(
        new THREE.ConeGeometry(outer ? 0.46 : 0.34, outer ? 3.5 : 2.35, 8),
        outer ? darkRoofMat : boneMat,
      );
      horn.position.set(hx, outer ? 10.1 : 9.65, 0);
      horn.rotation.z = hx > 0 ? -0.45 : 0.45;
      g.add(horn);
    });

    // Bone-white horned skull mound piled around the front pedestal base (only on upright shrine)
    if (!isRefl) {
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 1.4 - Math.PI * 0.2;
        const r = 4.6 + (i % 3) * 0.95;
        const skull = new THREE.Mesh(new THREE.DodecahedronGeometry(0.68 + (i % 2) * 0.22, 1), boneMat);
        skull.position.set(Math.cos(a) * r, 0.48 + (i % 2) * 0.25, Math.sin(a) * r * 0.65 + 1.8);
        skull.scale.set(1.1, 0.85, 1.1);
        g.add(skull);

        const sHornL = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.72, 5), boneMat);
        sHornL.position.set(skull.position.x - 0.5, skull.position.y + 0.45, skull.position.z);
        sHornL.rotation.z = 0.75;
        const sHornR = sHornL.clone();
        sHornR.position.x = skull.position.x + 0.5;
        sHornR.rotation.z = -0.75;
        g.add(sHornL, sHornR);
      }
    }

    if (flipY) {
      g.scale.y = -0.78;
      g.position.y = -0.05;
    }
    return g;
  };

  const upright = buildShrineBody(1, false);
  const reflected = buildShrineBody(0.36, true);
  root.add(upright, reflected);

  // Dark glossy obsidian mirror-water plane beneath the shrine
  const mirrorPlane = new THREE.Mesh(
    new THREE.CircleGeometry(32, 36),
    new THREE.MeshBasicMaterial({
      color: 0x060b16,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
    }),
  );
  mirrorPlane.rotation.x = -Math.PI / 2;
  mirrorPlane.position.y = 0.04;
  root.add(mirrorPlane);

  // Blood-crimson sky dome enclosing the entire arena
  const skyDome = new THREE.Mesh(
    new THREE.SphereGeometry(62, 24, 18),
    new THREE.MeshBasicMaterial({
      color: 0x3b050b,
      transparent: true,
      opacity: 0.9,
      side: THREE.BackSide,
      depthWrite: false,
    }),
  );
  root.add(skyDome);

  // Brighter cyan luminous spirit aura columns framing the shrine horizon (matches Sukuna reference top-right!)
  [-8.2, 8.2].forEach((px) => {
    const col = new THREE.Mesh(
      new THREE.CylinderGeometry(1.5, 2.6, 22, 12, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0x06b6d4,
        transparent: true,
        opacity: 0.28,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    col.position.set(px, 10, -1.8);
    root.add(col);
  });

  // Glowing cyan halo directly behind the shrine chamber for silhouette pop
  const shrineHalo = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 10),
    new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.22,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  shrineHalo.position.set(0, 4.2, -2.5);
  root.add(shrineHalo);

  return root;
}

export interface UnlimitedVoidRig {
  group: THREE.Group;
  blackHoleEye: THREE.Group;
  streakPlane: THREE.Mesh;
  ringOuter: THREE.Mesh;
  stars: THREE.Points;
  dome: THREE.Mesh;
}

/**
 * Anime-accurate Gojo's Unlimited Void matching user reference image:
 * Pitch-black cosmic void dome, colossal glowing black-hole singularity eye with
 * white-gold-cyan accretion horizon, blazing horizontal Milky Way starlight cloud band,
 * and floating cosmic star specks surrounding the player.
 */
export function createUnlimitedVoidDomain(glowTex: THREE.Texture): UnlimitedVoidRig {
  const group = new THREE.Group();

  // Pitch-black cosmic dome enclosing the whole arena
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(54, 30, 22),
    new THREE.MeshBasicMaterial({
      color: 0x020309,
      transparent: true,
      opacity: 0.92,
      side: THREE.BackSide,
      depthWrite: false,
    }),
  );
  group.add(dome);

  // Dark cosmic horizon floor ring so bright green meadow fades into pitch-black space during Unlimited Void
  const voidFloor = new THREE.Mesh(
    new THREE.CircleGeometry(46, 36),
    new THREE.MeshBasicMaterial({
      color: 0x02040c,
      transparent: true,
      opacity: 0.68,
      depthWrite: false,
    }),
  );
  voidFloor.rotation.x = -Math.PI / 2;
  voidFloor.position.y = 0.18;
  group.add(voidFloor);

  // Giant glowing black-hole eye elevated cleanly above the trees behind the hero silhouette
  const blackHoleEye = new THREE.Group();
  blackHoleEye.position.set(-2.2, 9.6, -18.5);
  blackHoleEye.renderOrder = 2;

  const eyeTex = createVoidEyeTexture();
  const eyeBillboard = new THREE.Mesh(
    new THREE.PlaneGeometry(31, 31),
    new THREE.MeshBasicMaterial({
      map: eyeTex,
      transparent: true,
      depthWrite: false,
      depthTest: false,
    }),
  );
  eyeBillboard.renderOrder = 2;
  blackHoleEye.add(eyeBillboard);

  const ringOuter = new THREE.Mesh(
    new THREE.TorusGeometry(9.2, 0.28, 10, 52),
    new THREE.MeshBasicMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.88,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      depthTest: false,
    }),
  );
  ringOuter.renderOrder = 3;
  blackHoleEye.add(ringOuter);

  const ringGold = new THREE.Mesh(
    new THREE.TorusGeometry(7.3, 0.34, 10, 52),
    new THREE.MeshBasicMaterial({
      color: 0xfde68a,
      transparent: true,
      opacity: 0.82,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      depthTest: false,
    }),
  );
  ringGold.renderOrder = 3;
  blackHoleEye.add(ringGold);

  group.add(blackHoleEye);

  // Blazing horizontal Milky Way star-mist streak slicing straight across the black hole!
  const streakPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(66, 14.5),
    new THREE.MeshBasicMaterial({
      map: createStarMistStreakTexture(),
      transparent: true,
      opacity: 0.98,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      depthTest: false,
      side: THREE.DoubleSide,
    }),
  );
  streakPlane.position.set(0, 8.8, -16.2);
  streakPlane.renderOrder = 4;
  group.add(streakPlane);

  // Floating white-blue starfield surrounding the battlefield
  const starCount = 240;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const a = (i / starCount) * Math.PI * 2 + (i % 7) * 0.4;
    const r = 10 + (i % 19) * 1.9;
    starPos[i * 3] = Math.cos(a) * r;
    starPos[i * 3 + 1] = 1.5 + ((i * 23) % 24);
    starPos[i * 3 + 2] = Math.sin(a) * r;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const stars = new THREE.Points(
    starGeo,
    new THREE.PointsMaterial({
      map: glowTex,
      color: 0xdbeafe,
      size: 0.65,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  group.add(stars);

  return { group, blackHoleEye, streakPlane, ringOuter, stars, dome };
}

export interface MonsterRig {
  group: THREE.Group;
  body: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  core: THREE.Mesh;
  hpBarFill: THREE.Mesh;
  hpBarGroup: THREE.Group;
  variant: 'brute' | 'stalker';
}

/**
 * Destructible Cursed Spirit / Shadow Golem roaming the meadow for players to shatter.
 */
export function createCursedMonster(
  variant: 'brute' | 'stalker',
  shadowTex: THREE.Texture,
): MonsterRig {
  const group = new THREE.Group();
  const body = new THREE.Group();
  group.add(body);

  const isBrute = variant === 'brute';
  const skinHex = isBrute ? 0x1e162e : 0x14212e;
  const accentHex = isBrute ? 0xef4444 : 0xa855f7;
  const coreHex = isBrute ? 0xf97316 : 0x22d3ee;

  const skinMat = new THREE.MeshStandardMaterial({
    color: skinHex,
    emissive: isBrute ? 0x2a0912 : 0x160e33,
    emissiveIntensity: 0.6,
    roughness: 0.68,
    metalness: 0.18,
  });
  const hornMat = new THREE.MeshStandardMaterial({
    color: 0xdcd3c6,
    roughness: 0.58,
  });
  const glowMat = new THREE.MeshBasicMaterial({ color: accentHex });
  const coreMat = new THREE.MeshBasicMaterial({ color: coreHex });

  // Ground contact shadow
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(isBrute ? 1.35 : 0.95, 16),
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.65,
    }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.04;
  group.add(shadow);

  // Legs
  const makeLeg = (x: number): THREE.Group => {
    const leg = new THREE.Group();
    leg.position.set(x, isBrute ? 1.15 : 1.0, 0);
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(isBrute ? 0.52 : 0.34, isBrute ? 1.1 : 0.95, isBrute ? 0.52 : 0.34),
      skinMat,
    );
    mesh.position.y = -0.5;
    mesh.castShadow = true;
    leg.add(mesh);
    return leg;
  };
  const leftLeg = makeLeg(isBrute ? -0.45 : -0.28);
  const rightLeg = makeLeg(isBrute ? 0.45 : 0.28);
  body.add(leftLeg, rightLeg);

  // Torso with exposed glowing cursed heart core
  const torso = new THREE.Mesh(
    new THREE.DodecahedronGeometry(isBrute ? 1.05 : 0.72, 0),
    skinMat,
  );
  torso.scale.set(isBrute ? 1.18 : 0.9, isBrute ? 1.15 : 1.25, isBrute ? 0.92 : 0.75);
  torso.position.y = isBrute ? 2.0 : 1.75;
  torso.castShadow = true;
  body.add(torso);

  const core = new THREE.Mesh(new THREE.OctahedronGeometry(isBrute ? 0.42 : 0.3, 0), coreMat);
  core.position.set(0, isBrute ? 2.05 : 1.82, isBrute ? 0.85 : 0.52);
  body.add(core);

  // Head + glowing eyes + horns
  const head = new THREE.Mesh(new THREE.BoxGeometry(isBrute ? 0.98 : 0.72, isBrute ? 0.78 : 0.65, isBrute ? 0.88 : 0.68), skinMat);
  head.position.set(0, isBrute ? 3.15 : 2.75, 0.14);
  head.castShadow = true;
  body.add(head);

  const eyeGeo = new THREE.BoxGeometry(0.18, 0.09, 0.08);
  const lEye = new THREE.Mesh(eyeGeo, glowMat);
  lEye.position.set(-0.2, isBrute ? 3.18 : 2.78, isBrute ? 0.6 : 0.48);
  const rEye = lEye.clone();
  rEye.position.x = 0.2;
  body.add(lEye, rEye);

  const hornGeo = new THREE.ConeGeometry(0.14, isBrute ? 0.95 : 0.75, 6);
  const hL = new THREE.Mesh(hornGeo, hornMat);
  hL.position.set(-0.42, isBrute ? 3.68 : 3.2, 0.05);
  hL.rotation.z = 0.48;
  const hR = hL.clone();
  hR.position.x = 0.42;
  hR.rotation.z = -0.48;
  body.add(hL, hR);

  // Jagged back spines
  for (let s = 0; s < 3; s++) {
    const spine = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.62, 5), hornMat);
    spine.position.set(0, (isBrute ? 2.4 : 2.15) - s * 0.4, isBrute ? -0.8 : -0.58);
    spine.rotation.x = -Math.PI * 0.35;
    body.add(spine);
  }

  // Arms
  const makeArm = (x: number): THREE.Group => {
    const arm = new THREE.Group();
    arm.position.set(x, isBrute ? 2.45 : 2.15, 0);
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(isBrute ? 0.48 : 0.3, isBrute ? 1.65 : 1.35, isBrute ? 0.52 : 0.3),
      skinMat,
    );
    mesh.position.y = -0.68;
    mesh.castShadow = true;
    arm.add(mesh);
    const claw = new THREE.Mesh(new THREE.OctahedronGeometry(isBrute ? 0.34 : 0.22, 0), glowMat);
    claw.position.y = -1.52;
    arm.add(claw);
    return arm;
  };
  const leftArm = makeArm(isBrute ? -1.3 : -0.86);
  const rightArm = makeArm(isBrute ? 1.3 : 0.86);
  body.add(leftArm, rightArm);

  // Crisp floating world-space HP bar above monster head
  const hpBarGroup = new THREE.Group();
  hpBarGroup.position.set(0, isBrute ? 4.4 : 3.85, 0);
  const hpBg = new THREE.Mesh(
    new THREE.PlaneGeometry(1.75, 0.22),
    new THREE.MeshBasicMaterial({ color: 0x0f172a, side: THREE.DoubleSide }),
  );
  const hpBarFill = new THREE.Mesh(
    new THREE.PlaneGeometry(1.65, 0.14),
    new THREE.MeshBasicMaterial({ color: accentHex, side: THREE.DoubleSide }),
  );
  hpBarFill.position.z = 0.01;
  hpBarGroup.add(hpBg, hpBarFill);
  group.add(hpBarGroup);

  return {
    group,
    body,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    core,
    hpBarFill,
    hpBarGroup,
    variant,
  };
}

/**
 * Colossal Haki-clad Gear 5 Giant Fist for Luffy's Gum-Gum Bajrang Gun.
 */
export function createBajrangFist(): THREE.Group {
  const g = new THREE.Group();
  const hakiMat = new THREE.MeshStandardMaterial({
    color: 0x1e1318,
    emissive: 0xdc2626,
    emissiveIntensity: 0.65,
    roughness: 0.32,
    metalness: 0.7,
  });
  const forearmMat = new THREE.MeshStandardMaterial({
    color: 0xf5c3a6,
    roughness: 0.68,
  });
  const cloudMat = new THREE.MeshBasicMaterial({
    color: 0xf8fafc,
    transparent: true,
    opacity: 0.78,
  });

  // Massive forearm rising upward
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.95, 6.5, 12), forearmMat);
  arm.position.y = 4.6;
  g.add(arm);

  // Haki fist palm & knuckles
  const palm = new THREE.Mesh(new THREE.BoxGeometry(4.4, 3.6, 4.2), hakiMat);
  palm.position.y = 0.6;
  g.add(palm);

  for (let i = 0; i < 4; i++) {
    const knuckle = new THREE.Mesh(new THREE.SphereGeometry(0.88, 10, 8), hakiMat);
    knuckle.position.set(-1.5 + i * 1.0, -1.0, 1.1);
    g.add(knuckle);
  }
  // Thumb wrap
  const thumb = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.1, 2.4), hakiMat);
  thumb.position.set(2.4, -0.2, 0.9);
  g.add(thumb);

  // Swirling white Gear 5 steam cloud collar
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const puff = new THREE.Mesh(new THREE.SphereGeometry(1.15, 8, 8), cloudMat);
    puff.position.set(Math.cos(a) * 2.55, 2.6 + (i % 2) * 0.4, Math.sin(a) * 2.55);
    g.add(puff);
  }
  // Glowing fiery golden impact halo around knuckles
  const halo = new THREE.Mesh(
    new THREE.TorusGeometry(3.2, 0.16, 8, 28),
    new THREE.MeshBasicMaterial({ color: 0xfde047 }),
  );
  halo.rotation.x = Math.PI / 2;
  halo.position.y = -0.8;
  g.add(halo);
  return g;
}
