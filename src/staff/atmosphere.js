// Transparent light pass between the painted study and the 3D staff.
// Positions in the room follow the centre crop of the painting. The magic
// follows the workbench anchor supplied by the camera, even in portrait.
const { sin, cos, PI } = Math;
const TAU = 2 * PI, clamp = x => Math.min(1, Math.max(0, x)), fract = x => x - Math.floor(x);
const roomW = 1672, roomH = 941;
const candles = [[70, 620, 1], [1413, 472, .68], [376, 229, .42], [407, 256, .32]];
const ringLight = { idle: 1, parts: .67, bind: 1, rack: 0, name: .22 };

// Soft sprite stamps are shared by light shafts, candle haloes and sparks.
function halo(color, img = document.createElement('canvas')) {
  img.width = img.height = 128;
  const g = img.getContext('2d');
  const ramp = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [r, a] of [[0, 'ff'], [.13, 'da'], [.32, '86'], [.56, '38'], [.8, '0b'], [1, '00']]) {
    ramp.addColorStop(r, color + a);
  }
  g.fillStyle = ramp;
  g.fillRect(0, 0, 128, 128);
  return img;
}

export function createAtmosphere(canvas) {
  const g = canvas.getContext('2d', { alpha: true });
  const soft = window.matchMedia('(prefers-reduced-motion: reduce)');
  const amber = halo('#ff8b2b'), gold = halo('#ffd88a'), sun = halo('#ffce81');
  let tint, magic, dead = false, seed = 7243;
  const random = () => (seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296;
  const motes = Array.from({ length: 146 }, () => ({
    x: random(), y: random(), z: random(), a: TAU * random(), speed: .56 + random()
  }));

  function light(img, x, y, rx, ry, a) {
    if (a < .003 || rx <= 0 || ry <= 0) return;
    g.globalAlpha = Math.min(1, a);
    g.drawImage(img, x - rx, y - ry, rx * 2, ry * 2);
  }
  function point(x, y, r, a, color = '#fff5bc') {
    if (a < .005) return;
    g.globalAlpha = Math.min(1, a);
    g.fillStyle = color;
    g.beginPath();
    g.arc(x, y, r, 0, TAU);
    g.fill();
  }
  function star(x, y, w, h, a) {
    light(amber, x, y, w * 2, h * 2, .55 * a);
    g.globalAlpha = clamp(a);
    g.fillStyle = '#fff4be';
    g.beginPath();
    g.moveTo(x, y - h);
    for (const s of [1, -1]) {
      g.quadraticCurveTo(x + s * .1 * w, y - s * .1 * h, x + s * w, y);
      g.quadraticCurveTo(x + s * .1 * w, y + s * .1 * h, x, y + s * h);
    }
    g.fill();
  }
  function room(t, energy) {
    // Gold flecks brighten momentarily on passing through a sunbeam.
    const pulse = .97 + .06 * sin(t * .58);
    g.save();
    g.translate(1375, 207);
    g.rotate(-.63);
    light(sun, -440, 0, 725, 180, .09 * pulse);
    light(sun, -400, -63, 560, 38, .074 * pulse);
    light(sun, -381, 23, 607, 54, .061 * pulse);
    light(sun, -350, 92, 493, 21, .041 * pulse);
    g.restore();
    candles.forEach(([x, y, k], i) => {
      const fire = .78 + .12 * sin(8.1 * t + i) + .06 * sin(13.7 * t + 3 * i) + .04 * sin(23 * t - i);
      const dx = (sin(4.1 * t - i) + sin(7 * t + i)) * k;
      light(amber, x + dx, y, 103 * k, 91 * k, fire * (.29 + .07 * energy));
      light(gold, x + dx, y, 16 * k, (19 + fire * 14) * k, fire * .6);
    });
    for (const m of motes) {
      const age = fract(m.y + t * .024 * m.speed);
      const x = 181 + 1196 * m.x + 25 * sin(.42 * t + m.a) + 19 * cos(.17 * t + 2 * m.a);
      const y = 693 - 549 * age + 9 * sin(.46 * t + m.a);
      const beam = clamp(1 - Math.abs(y - 207 - .73 * (1375 - x)) / 160);
      const blink = .52 + .48 * sin(t * m.speed * 1.47 + m.a);
      const a = sin(PI * age) * (.24 + .66 * beam + .12 * energy) * (.51 + .49 * blink);
      const size = .7 + 1.31 * m.z * m.z;
      light(gold, x, y, 4.9 * size, 4.9 * size, .46 * a);
      point(x, y, size, a, '#ffdf9c');
    }
  }

  // The glyphs are small pieces of gold inlay on a foreshortened astrolabe.
  // Draw them in screen space so the thinnest strokes survive the projection.
  const marks = [
    [-7, 0, 0, -4, 7, 0, 0, 4, -7, 0],
    [-8, 3, -3, -3, 3, 3, 8, -3],
    [-7, -3, 0, 3, 7, -3, 0, 3, 0, 6],
    [-8, 1, -3, 1, 0, -4, 3, 1, 8, 1]
  ];
  function trace(path, width, a, color = '#ffda85') {
    if (a < .005) return;
    g.strokeStyle = '#ff822c';
    g.lineWidth = width * 4.8;
    g.globalAlpha = .155 * a;
    g.stroke(path);
    g.strokeStyle = color;
    g.lineWidth = width;
    g.globalAlpha = clamp(a);
    g.stroke(path);
  }
  function seal(t, energy, force, a) {
    const pixel = 1 / g.getTransform().a;
    const v = Math.max(.106, Math.min(.179, pixel * .047)) + .108 * energy;
    const speed = t * .064;
    const breathe = .89 + .09 * cos(1.68 * t);
    light(amber, 0, 1, 507, 108 + 49 * energy, a * (.26 + energy * .16));
    light(amber, 0, 2, 239, 32 + energy * 23, a * (.38 + .09 * breathe));
    light(gold, 0, 1, 87, 27, a * (.37 + .15 * energy));
    light(magic, 0, -19, 356, 156, .22 * force * a);
    for (const [r, w, alpha] of [
      [350, 1.72, .92], [280, 2.12, 1], [156, 1.36, .87],
      [312, 1, .53 * energy], [70, 1.6, energy], [373, .92, .65 * energy]
    ]) {
      const path = new Path2D();
      path.ellipse(0, 0, r, r * v, 0, 0, TAU);
      if (r === 312 || r === 373) {
        g.setLineDash([1, 6.2]);
        g.lineDashOffset = t * (r === 312 ? 10 : -6);
      }
      trace(path, Math.max(w + .54 * energy, 1.48 * pixel), a * alpha * breathe, energy > .5 ? '#fff0a5' : '#ffc85d');
      g.setLineDash([]);
    }
    const runes = new Path2D();
    for (let i = 0; i < 16; i++) {
      const q = TAU * i / 16;
      const x = 350 * cos(q), y = 350 * v * sin(q);
      const k = .75 + .25 * sin(q);
      const hot = .67 + .33 * cos(q * 4 - 1.9 * t);
      if (i % 4 === 0) {
        star(x, y, 15 + 15 * energy, 6.5 + 10 * energy, a * (.81 + .19 * hot));
      } else {
        const mark = marks[i % marks.length];
        for (let j = 0; j < mark.length; j += 2) {
          const u = x + k * (mark[j] + cos(q) * mark[j + 1]), w = y + k * mark[j + 1];
          if (!j) runes.moveTo(u, w); else runes.lineTo(u, w);
        }
        light(gold, x, y, 19 * k, 10 * k, hot * a * .78);
      }
      if (energy > .01) {
        const theta = q + speed * 2.3;
        const xx = 242 * cos(theta), yy = 242 * v * sin(theta);
        light(amber, xx, yy, 21, 13, a * energy);
        point(xx, yy, i % 2 ? 1.6 : 3.8, a * energy);
      }
    }
    trace(runes, 1.76, a * breathe);
    for (let i = 0; i < 3; i++) {
      const q = speed * 2 + TAU * i / 3 + 1.6;
      light(gold, 280 * cos(q), 280 * v * sin(q), 47, 7.5, a * .48);
    }
    // The four facets catch different amounts of the glow.
    const rays = [74 * breathe, 11, 22 + 9 * energy, 11, 74 * breathe, 11, 22 + 9 * energy, 11];
    g.save();
    g.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 8; i++) {
      const q = i * PI / 4, next = q + PI / 4;
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(cos(q) * rays[i], sin(q) * rays[i]);
      g.lineTo(cos(next) * rays[(i + 1) % 8], sin(next) * rays[(i + 1) % 8]);
      g.closePath();
      g.fillStyle = i % 2 ? '#fff5a9' : '#ffbe53';
      g.globalAlpha = clamp(a);
      g.fill();
    }
    g.restore();
    light(gold, 0, 0, 13, 13, .51 * a);
    for (let i = 0; i < 40; i++) {
      const m = motes[i], age = fract(m.x + t * .18 * m.speed);
      const x = 298 * cos(m.a) * (.93 - age * .16) + 14 * sin(t + m.a);
      const y = 296 * v * sin(m.a) - age * (72 + m.z * 153);
      const k = a * sin(PI * age) * (.55 + .45 * sin(t * 2.2 + m.a));
      light(amber, x, y, 10, 10, .76 * k);
      if (i % 7 === 1) star(x, y, 3.8, 4.2, k);
      else point(x, y, .87 + m.z, k);
    }
  }

  function binding(t, bind, charge, height) {
    const e = clamp(bind + .4 * charge);
    if (e <= .003) return;
    light(magic, 0, -height * .42, 232, height * .71, .18 * e);
    light(gold, 0, -5, 129, 93, .34 * e);
    light(amber, 0, -8, 21, 144, .82 * e);
    if (bind < .003) return;
    // A double thread of starlight winds around the staff. Its leading
    // edge climbs as the binding builds, leaving sparks suspended behind.
    const reach = .24 + .76 * bind;
    const phase = -t * 1.83;
    const curve = (u, drift) => sin(u * 12.8 + phase + drift) * (64 + 76 * sin(PI * u));
    const fade = g.createLinearGradient(0, 0, 0, -height * reach);
    for (const [p, alpha] of [[0, '00'], [.18, 'c0'], [.48, 'ff'], [.84, 'b0'], [1, '00']]) {
      fade.addColorStop(p, tint + alpha);
    }
    for (let j = 0; j < 3; j++) {
      const path = new Path2D();
      for (let i = 0; i <= 120; i++) {
        const u = reach * i / 120;
        const x = curve(u, (j - 1) * .126 * sin(22 * u + t));
        path.lineTo(x, -height * u);
      }
      g.strokeStyle = fade;
      if (j === 0) {
        const thread = g.createLinearGradient(0, 0, 0, -height * reach);
        thread.addColorStop(0, '#ffbc4900');
        thread.addColorStop(.27, '#ffe984fc');
        thread.addColorStop(.64, '#ffc766f0');
        thread.addColorStop(1, '#ff8f4100');
        g.strokeStyle = thread;
      }
      g.globalAlpha = bind * (j === 1 ? .96 : .67);
      g.lineWidth = j === 1 ? 3.4 : 1.35;
      g.stroke(path);
      if (j === 1) {
        for (const w of [11, 23, 42]) {
          g.globalAlpha = bind * 1.21 / w;
          g.lineWidth = w;
          g.stroke(path);
        }
      }
    }
    for (let i = 0; i < 120; i++) {
      const m = motes[i], u = fract(m.y + t * .13 * m.speed);
      const x = curve(u, 0), y = -height * u;
      const a = bind * sin(PI * clamp(u / reach));
      const spread = (m.x - .5) * (i < 86 ? 28 : 198);
      const k = a * (.45 + .55 * cos(u * 16 + phase * 1.9));
      if (i < 86) {
        light(magic, x, y, 31, 31, .32 * k);
        light(gold, x, y, 13, 13, .59 * k);
      }
      point(x + spread, y, .64 + m.z, a, i % 3 ? '#ffdb99' : '#ffefff');
      if (i % 17 === 0) star(x + spread, y, 5, 6, a);
    }
    for (let i = 0; i < 4; i++) {
      const u = fract(i * .25 + t * .32);
      star(curve(u, 0), -height * u, 13, 10, bind * sin(PI * clamp(u / reach)));
    }
  }

  function draw(t, opts = {}) {
    if (dead) return;
    const { mode = 'idle', x = .5, y = .77, scale = 1, color = '#d66bff' } = opts;
    const bind = clamp(opts.bind ?? 0), charge = clamp(opts.charge ?? 0);
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    const ratio = Math.min(Math.max(window.devicePixelRatio || 1, 1.25), 2, 2304 / Math.max(w, h), Math.sqrt(2400000 / (w * h)));
    const W = Math.max(1, Math.floor(w * ratio)), H = Math.max(1, Math.floor(h * ratio));
    if (canvas.width !== W || canvas.height !== H) {
      canvas.width = W;
      canvas.height = H;
    }
    if (soft.matches) t = 1.5;
    const rgb = /^#[0-9a-f]{6}([0-9a-f]{2})?$/i.test(color) ? color.slice(0, 7) :
      /^#[0-9a-f]{3,4}$/i.test(color) ? '#' + color[1].repeat(2) + color[2].repeat(2) + color[3].repeat(2) : '#d66bff';
    if (rgb !== tint) {
      tint = rgb;
      magic = halo(tint, magic);
    }
    const crop = Math.max(W / roomW, H / roomH);
    g.clearRect(0, 0, W, H);
    g.save();
    g.globalCompositeOperation = 'lighter';
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.setTransform(crop, 0, 0, crop, (W - roomW * crop) / 2, (H - roomH * crop) / 2);
    room(t, bind);
    const size = scale * .42 * Math.min(W, 1.78 * H) / 700;
    if (size > 0) {
      g.setTransform(size, 0, 0, size, W * x, H * y);
      const opacity = Math.max(bind, ringLight[mode] ?? .18);
      if (opacity > 0) seal(t, bind, charge, opacity);
      binding(t, bind, charge, H * Math.max(.21, y - .165) / size);
    }
    g.restore();
  }
  return {
    draw,
    dispose() {
      dead = true;
      g.clearRect(0, 0, canvas.width, canvas.height);
      for (const stamp of [amber, gold, sun, magic]) if (stamp) stamp.width = stamp.height = 1;
    }
  };
}
