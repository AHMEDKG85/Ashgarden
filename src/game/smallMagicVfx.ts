import * as THREE from 'three';
import { createMagicCircleTexture } from './textures';

const circleTexCache = new Map<string, THREE.CanvasTexture>();

function getMagicCircleTex(primary: string, secondary: string): THREE.CanvasTexture {
  const key = `${primary}_${secondary}`;
  let tex = circleTexCache.get(key);
  if (!tex) {
    tex = createMagicCircleTexture(primary, secondary);
    circleTexCache.set(key, tex);
  }
  return tex;
}

/**
 * Ornate rotating glowing magic circle placed flat on the ground or stacked overhead in the sky.
 */
export function createMagicCircleMesh(
  radius: number,
  primaryHex: string,
  secondaryHex: string,
  opacity = 0.92,
): THREE.Mesh {
  const tex = getMagicCircleTex(primaryHex, secondaryHex);
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(radius * 2, radius * 2),
    new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      opacity,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );
  mesh.rotation.x = -Math.PI / 2;
  return mesh;
}

/**
 * Builds the colossal twin glowing cosmic eyes for the "Gaze" spell seen in the gameplay video.
 */
export function createGazeSkyEyes(): THREE.Group {
  const group = new THREE.Group();

  const buildOneEye = (xOffset: number): THREE.Group => {
    const eye = new THREE.Group();
    eye.position.set(xOffset, 0, 0);

    // Outer fiery pink-gold almond halo
    const sclera = new THREE.Mesh(
      new THREE.RingGeometry(2.2, 4.9, 32),
      new THREE.MeshBasicMaterial({
        color: 0xfb923c,
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    );
    sclera.scale.set(1.22, 0.88, 1);
    eye.add(sclera);

    const outerRim = new THREE.Mesh(
      new THREE.TorusGeometry(4.6, 0.24, 8, 40),
      new THREE.MeshBasicMaterial({
        color: 0xfda4af,
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    outerRim.scale.set(1.22, 0.88, 1);
    eye.add(outerRim);

    // Dark cosmic iris + blazing golden pupil star
    const iris = new THREE.Mesh(
      new THREE.CircleGeometry(2.6, 28),
      new THREE.MeshBasicMaterial({
        color: 0x240b18,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    );
    eye.add(iris);

    const pupil = new THREE.Mesh(
      new THREE.CircleGeometry(1.15, 20),
      new THREE.MeshBasicMaterial({
        color: 0xfff7ed,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    );
    pupil.position.z = 0.08;
    eye.add(pupil);

    const starH = new THREE.Mesh(
      new THREE.PlaneGeometry(5.6, 0.36),
      new THREE.MeshBasicMaterial({
        color: 0xfde68a,
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    );
    starH.position.z = 0.14;
    const starV = starH.clone();
    starV.rotation.z = Math.PI / 2;
    starV.scale.set(0.65, 1, 1);
    eye.add(starH, starV);

    return eye;
  };

  group.add(buildOneEye(-6.2), buildOneEye(6.2));
  return group;
}

/**
 * Builds the terrifying crimson-black eclipse with glowing spiky crossflare for "Doom".
 */
export function createDoomEclipse(): THREE.Group {
  const g = new THREE.Group();

  const core = new THREE.Mesh(
    new THREE.SphereGeometry(5.8, 28, 20),
    new THREE.MeshBasicMaterial({ color: 0x050105 }),
  );
  g.add(core);

  const halo = new THREE.Mesh(
    new THREE.TorusGeometry(6.1, 0.45, 10, 48),
    new THREE.MeshBasicMaterial({
      color: 0xfca5a5,
      blending: THREE.AdditiveBlending,
      transparent: true,
      opacity: 0.95,
    }),
  );
  g.add(halo);

  // Sharp horizontal & diagonal crimson-white eclipse flare spikes
  const spikeGeo = new THREE.ConeGeometry(0.95, 14.5, 4);
  const spikeMat = new THREE.MeshBasicMaterial({
    color: 0xff5a5a,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const spikeL = new THREE.Mesh(spikeGeo, spikeMat);
  spikeL.rotation.z = Math.PI / 2;
  spikeL.position.x = -11.5;
  const spikeR = new THREE.Mesh(spikeGeo, spikeMat);
  spikeR.rotation.z = -Math.PI / 2;
  spikeR.position.x = 11.5;
  g.add(spikeL, spikeR);

  const vortex = new THREE.Mesh(
    new THREE.RingGeometry(7.2, 22.0, 42),
    new THREE.MeshBasicMaterial({
      color: 0x991b1b,
      transparent: true,
      opacity: 0.34,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  g.add(vortex);

  return g;
}

/**
 * Builds the jagged vertical space-time tear splitting open the canal town for "Rift".
 */
export function createVoidRiftChasm(): THREE.Group {
  const g = new THREE.Group();

  // Tall dark starry fissure slice
  const shape = new THREE.Shape();
  shape.moveTo(-0.5, 0);
  shape.lineTo(-2.4, 4.5);
  shape.lineTo(-1.1, 9.2);
  shape.lineTo(-3.4, 15.8);
  shape.lineTo(-0.8, 22.5);
  shape.lineTo(0.9, 25.0);
  shape.lineTo(2.9, 17.5);
  shape.lineTo(1.2, 11.0);
  shape.lineTo(3.2, 5.4);
  shape.lineTo(0.8, 0);
  shape.closePath();

  const fissure = new THREE.Mesh(
    new THREE.ShapeGeometry(shape),
    new THREE.MeshBasicMaterial({
      color: 0x050918,
      side: THREE.DoubleSide,
    }),
  );
  g.add(fissure);

  // Glowing cyan-white jagged crack rim
  const rimPts = shape.getPoints().map((p) => new THREE.Vector3(p.x, p.y, 0.08));
  const rimGeo = new THREE.BufferGeometry().setFromPoints(rimPts);
  const rim = new THREE.Line(
    rimGeo,
    new THREE.LineBasicMaterial({ color: 0xe0f2fe, linewidth: 2 }),
  );
  g.add(rim);

  // Soft outer teal-white dimensional aura
  const aura = new THREE.Mesh(
    new THREE.PlaneGeometry(11, 26),
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.28,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );
  aura.position.y = 12;
  g.add(aura);

  return g;
}

/**
 * Builds the blazing giant miniature sun for "Zenith".
 */
export function createZenithSunOrb(): THREE.Group {
  const g = new THREE.Group();
  const core = new THREE.Mesh(
    new THREE.IcosahedronGeometry(3.4, 2),
    new THREE.MeshBasicMaterial({ color: 0xfff7d1 }),
  );
  g.add(core);

  const mid = new THREE.Mesh(
    new THREE.IcosahedronGeometry(4.1, 2),
    new THREE.MeshBasicMaterial({
      color: 0xf97316,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  g.add(mid);

  const halo = new THREE.Mesh(
    new THREE.SphereGeometry(5.1, 18, 12),
    new THREE.MeshBasicMaterial({
      color: 0xfde047,
      transparent: true,
      opacity: 0.26,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  g.add(halo);
  return g;
}

/**
 * Builds a dramatic stylized fiery mushroom cloud puff for "Explosion", "Zenith", and "Nadir".
 */
export function createExplosionMushroom(tintHex = 0xf97316): THREE.Group {
  const g = new THREE.Group();
  const stemMat = new THREE.MeshBasicMaterial({
    color: 0x3a261c,
    transparent: true,
    opacity: 0.85,
  });
  const fireMat = new THREE.MeshBasicMaterial({
    color: tintHex,
    transparent: true,
    opacity: 0.9,
  });
  const coreMat = new THREE.MeshBasicMaterial({
    color: 0xfef08a,
    transparent: true,
    opacity: 0.88,
  });

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 3.1, 8.5, 10), stemMat);
  stem.position.y = 4.2;
  g.add(stem);

  const cap = new THREE.Mesh(new THREE.IcosahedronGeometry(5.2, 1), fireMat);
  cap.position.y = 9.2;
  cap.scale.set(1.25, 0.72, 1.25);
  g.add(cap);

  const innerCap = new THREE.Mesh(new THREE.IcosahedronGeometry(3.4, 1), coreMat);
  innerCap.position.y = 8.4;
  innerCap.scale.set(1.15, 0.65, 1.15);
  g.add(innerCap);

  return g;
}
