import * as THREE from 'three';

function createCanvas(size = 256): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  repeat = 1,
  isColor = true,
  anisotropy = 4,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function createStoneTexture(anisotropy = 4): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const [c, ctx] = createCanvas(256);
  const [bc, bctx] = createCanvas(256);

  ctx.fillStyle = '#8b8d8a';
  ctx.fillRect(0, 0, 256, 256);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, 256, 256);

  // Painted masonry noise speckles
  for (let i = 0; i < 650; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const r = 2 + Math.random() * 9;
    const shade = 112 + Math.floor(Math.random() * 58);
    ctx.fillStyle = `rgba(${shade}, ${shade + 4}, ${shade - 2}, 0.28)`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();

    bctx.fillStyle = `rgba(${shade}, ${shade}, ${shade}, 0.35)`;
    bctx.beginPath();
    bctx.arc(x, y, r, 0, Math.PI * 2);
    bctx.fill();
  }

  // Subtle moss specks
  for (let i = 0; i < 90; i++) {
    ctx.fillStyle = 'rgba(72, 118, 56, 0.22)';
    ctx.beginPath();
    ctx.arc(Math.random() * 256, Math.random() * 256, 4 + Math.random() * 11, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle block mortar lines
  ctx.strokeStyle = 'rgba(54, 58, 60, 0.36)';
  ctx.lineWidth = 3;
  bctx.strokeStyle = 'rgba(30, 30, 30, 0.8)';
  bctx.lineWidth = 4;
  for (let row = 0; row < 4; row++) {
    const y = row * 64;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
    bctx.beginPath();
    bctx.moveTo(0, y);
    bctx.lineTo(256, y);
    bctx.stroke();

    const offset = row % 2 === 0 ? 0 : 64;
    for (let col = 0; col < 2; col++) {
      const x = (col * 128 + offset) % 256;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + 64);
      ctx.stroke();
      bctx.beginPath();
      bctx.moveTo(x, y);
      bctx.lineTo(x, y + 64);
      bctx.stroke();
    }
  }

  return {
    map: finalizeTexture(c, 1, true, anisotropy),
    bumpMap: finalizeTexture(bc, 1, false, anisotropy),
  };
}

export function createGrassBumpTexture(anisotropy = 4): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(256);
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1600; i++) {
    const v = 90 + Math.floor(Math.random() * 90);
    ctx.strokeStyle = `rgba(${v},${v},${v},0.45)`;
    ctx.lineWidth = 1.5;
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (Math.random() - 0.5) * 6, y - 5 - Math.random() * 8);
    ctx.stroke();
  }
  return finalizeTexture(c, 18, false, anisotropy);
}

export function createBarkTexture(anisotropy = 4): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(128);
  ctx.fillStyle = '#5c4230';
  ctx.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 140; i++) {
    const x = Math.random() * 128;
    const tone = Math.random() > 0.5 ? 'rgba(42,28,18,0.45)' : 'rgba(116,84,58,0.35)';
    ctx.strokeStyle = tone;
    ctx.lineWidth = 1 + Math.random() * 3;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.bezierCurveTo(x + 4, 42, x - 4, 84, x, 128);
    ctx.stroke();
  }
  return finalizeTexture(c, 2, true, anisotropy);
}

export function createWoodCrateTexture(anisotropy = 4): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(128);
  ctx.fillStyle = '#8d6238';
  ctx.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(120,78,38,0.32)' : 'rgba(166,118,68,0.25)';
    ctx.fillRect(0, i * 22, 128, 20);
  }
  ctx.strokeStyle = '#543519';
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, 118, 118);
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(10, 10);
  ctx.lineTo(118, 118);
  ctx.stroke();
  return finalizeTexture(c, 1, true, anisotropy);
}

export function createObsidianEmberTexture(anisotropy = 4): {
  map: THREE.CanvasTexture;
  emissiveMap: THREE.CanvasTexture;
} {
  const [c, ctx] = createCanvas(256);
  const [ec, ectx] = createCanvas(256);
  ctx.fillStyle = '#1f1e26';
  ctx.fillRect(0, 0, 256, 256);
  ectx.fillStyle = '#000000';
  ectx.fillRect(0, 0, 256, 256);

  // Subtle carved basalt texture
  for (let i = 0; i < 240; i++) {
    const shade = 26 + Math.floor(Math.random() * 28);
    ctx.fillStyle = `rgba(${shade}, ${shade - 2}, ${shade + 8}, 0.55)`;
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 12 + Math.random() * 26, 8 + Math.random() * 18);
  }

  // Molten golden-orange cracks (Hyperion, the Sun That Walks)
  for (let i = 0; i < 14; i++) {
    let x = Math.random() * 256;
    let y = Math.random() * 256;
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 2.5;
    ectx.strokeStyle = '#ff9922';
    ectx.lineWidth = 4;
    ctx.beginPath();
    ectx.beginPath();
    ctx.moveTo(x, y);
    ectx.moveTo(x, y);
    for (let s = 0; s < 5; s++) {
      x += (Math.random() - 0.5) * 65;
      y += (Math.random() - 0.5) * 65;
      ctx.lineTo(x, y);
      ectx.lineTo(x, y);
    }
    ctx.stroke();
    ectx.stroke();
  }

  return {
    map: finalizeTexture(c, 1, true, anisotropy),
    emissiveMap: finalizeTexture(ec, 1, true, anisotropy),
  };
}

export function createSoftGlowTexture(): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(64);
  const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.35, 'rgba(255,244,200,0.8)');
  grad.addColorStop(0.7, 'rgba(255,210,120,0.22)');
  grad.addColorStop(1, 'rgba(255,200,100,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(64);
  const grad = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
  grad.addColorStop(0, 'rgba(18, 28, 18, 0.55)');
  grad.addColorStop(0.55, 'rgba(18, 28, 18, 0.22)');
  grad.addColorStop(1, 'rgba(18, 28, 18, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  return tex;
}

export function createSkyGradientTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  // Vivid sunlit sky palette matched to the Small Magic canal town gameplay video
  grad.addColorStop(0.0, '#1e53b5'); // rich sunny zenith blue
  grad.addColorStop(0.24, '#3d82de'); // vivid azure sky
  grad.addColorStop(0.42, '#70aff0'); // crisp cerulean
  grad.addColorStop(0.51, '#b6d8fa'); // sunlit hazy horizon
  grad.addColorStop(0.58, '#e1effd'); // light cream horizon mist
  grad.addColorStop(1.0, '#4f8c3c'); // lush sunlit meadow bounce
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  // Soft sunlit puffy cumulus bands near the horizon
  for (let i = 0; i < 34; i++) {
    const cx = Math.random() * 512;
    const cy = 62 + Math.random() * 68;
    const rx = 22 + Math.random() * 54;
    const ry = 10 + Math.random() * 18;
    const cGrad = ctx.createRadialGradient(cx, cy - ry * 0.25, 2, cx, cy, rx);
    cGrad.addColorStop(0, 'rgba(255, 255, 255, 0.72)');
    cGrad.addColorStop(0.48, 'rgba(232, 242, 255, 0.36)');
    cGrad.addColorStop(1, 'rgba(180, 212, 248, 0)');
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, ry / rx);
    ctx.translate(-cx, -cy);
    ctx.fillStyle = cGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates an ornate glowing arcane rune circle texture (used on ground & stacked sky circles
 * for Zeus's Spear, Shrine, Explosion, Zenith, Nadir, Singularity, Gaze, Tornado, Rift).
 */
export function createMagicCircleTexture(
  primaryHex = '#7dd3fc',
  secondaryHex = '#fde68a',
): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(512);
  ctx.clearRect(0, 0, 512, 512);
  const cx = 256;
  const cy = 256;

  // Soft radial glow base
  const glow = ctx.createRadialGradient(cx, cy, 24, cx, cy, 248);
  glow.addColorStop(0, `${primaryHex}33`);
  glow.addColorStop(0.62, `${primaryHex}1f`);
  glow.addColorStop(0.88, `${secondaryHex}28`);
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 512, 512);

  // Outer rings
  const ring = (r: number, lw: number, color: string) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  };
  ring(232, 5, primaryHex);
  ring(216, 2.5, secondaryHex);
  ring(176, 4, primaryHex);
  ring(162, 2, secondaryHex);
  ring(106, 3.5, primaryHex);
  ring(64, 2.5, secondaryHex);

  // Intersecting geometric star / hexagram & octagon
  for (let pass = 0; pass < 2; pass++) {
    ctx.strokeStyle = pass === 0 ? primaryHex : secondaryHex;
    ctx.lineWidth = 3;
    ctx.beginPath();
    const rot = pass * (Math.PI / 4);
    for (let i = 0; i <= 4; i++) {
      const a = rot + (i * Math.PI) / 2;
      const x = cx + Math.cos(a) * 162;
      const y = cy + Math.sin(a) * 162;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // Stylized arcane rune ticks around the outer band
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const rx = cx + Math.cos(a) * 196;
    const ry = cy + Math.sin(a) * 196;
    ctx.save();
    ctx.translate(rx, ry);
    ctx.rotate(a + Math.PI / 2);
    ctx.beginPath();
    if (i % 3 === 0) {
      ctx.moveTo(-6, -8);
      ctx.lineTo(6, -8);
      ctx.lineTo(-4, 8);
      ctx.lineTo(6, 8);
    } else if (i % 3 === 1) {
      ctx.moveTo(0, -9);
      ctx.lineTo(0, 9);
      ctx.moveTo(-6, -3);
      ctx.lineTo(6, 3);
    } else {
      ctx.moveTo(-5, -7);
      ctx.lineTo(5, 0);
      ctx.lineTo(-5, 7);
    }
    ctx.stroke();
    ctx.restore();
  }

  // Inner radial spokes
  ctx.strokeStyle = `${secondaryHex}aa`;
  ctx.lineWidth = 1.8;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 64, cy + Math.sin(a) * 64);
    ctx.lineTo(cx + Math.cos(a) * 106, cy + Math.sin(a) * 106);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates sparkling turquoise river water with soft bright foam streaks.
 */
export function createCanalWaterTexture(anisotropy = 4): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(256);
  const grad = ctx.createLinearGradient(0, 0, 256, 256);
  grad.addColorStop(0, '#1e88c5');
  grad.addColorStop(0.5, '#29a8dc');
  grad.addColorStop(1, '#1a7ab8');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Soft sunlit ripple streaks & foam highlights
  for (let i = 0; i < 60; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const w = 18 + Math.random() * 48;
    const h = 2 + Math.random() * 4;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(235, 250, 255, 0.42)' : 'rgba(130, 224, 255, 0.25)';
    ctx.beginPath();
    ctx.ellipse(x, y, w * 0.5, h * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  return finalizeTexture(c, 4, true, anisotropy);
}

/**
 * Generates a bright painted plaster & subtle brick house facade texture.
 */
export function createPlasterWallTexture(baseHex: string, anisotropy = 4): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(128);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 240; i++) {
    const light = i % 2 === 0;
    ctx.fillStyle = light ? 'rgba(255,255,255,0.08)' : 'rgba(40,25,15,0.07)';
    ctx.fillRect(Math.random() * 128, Math.random() * 128, 6 + Math.random() * 18, 4 + Math.random() * 10);
  }
  // Subtle horizontal masonry seams
  ctx.strokeStyle = 'rgba(40,30,20,0.12)';
  ctx.lineWidth = 1.5;
  for (let y = 16; y < 128; y += 16) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(128, y);
    ctx.stroke();
  }
  return finalizeTexture(c, 1, true, anisotropy);
}

