import test from 'node:test';
import assert from 'node:assert/strict';
import { PerspectiveCamera, Vector3 } from 'three';
import { createMarkerRenderer } from '../src/friends/markers.js';

// Keep these deterministic. The browser checks cover real HUD and camera
// timing, but an attack can turn a wizard during a screen-edge assertion.
function setup(t, count = 1) {
  globalThis.window = { innerWidth: 932, innerHeight: 375 };
  t.after(() => { delete globalThis.window; });
  const camera = new PerspectiveCamera(75, 932 / 375, .01, 300);
  camera.position.y = 2.23;
  camera.updateMatrixWorld();
  const node = () => ({ style: {}, hidden: true });
  const pins = Array.from({length: count}, () => ({
    side: 1, listed: true, meters: 8, body: { position: new Vector3(0, 0, -8) },
    pin: node(), legend: node(), diamond: node(), arrow: node(), distance: node(),
  }));
  let reads = 0;
  const draw = createMarkerRenderer(pins, camera, (w, h) => {
    reads++;
    return { w, h, top: -40, bottom: 40, gap: 38, em: 12, halfWidth: 72, insetX: 10, inlineEdges: true };
  });
  return { pins, draw: () => draw(true, count), reads: () => reads };
}

test('a friend behind the camera keeps a stable turn direction and returns to a diamond', t => {
  const { pins: [m], draw } = setup(t);
  draw();
  assert(!m.pin.hidden && !m.atEdge && m.distance.hidden);
  assert(+m.pin.style.opacity < .3, 'clear the reticle');
  m.body.position.set(-3, 0, 8);
  draw();
  assert(m.atEdge && m.x < 0 && m.arrow.style.display === '');
  assert.equal(m.distance.textContent, '8 m');
  m.body.position.x = .01;
  draw();
  assert(m.x < 0, 'tiny pose changes must not flip a rear arrow');
  m.body.position.x = 3;
  draw();
  assert(m.x > 0 && m.x < window.innerWidth / 2);
  m.body.position.z = -8;
  m.downed = true;
  draw();
  assert(!m.atEdge && !m.distance.hidden && m.legend.style.transform === '');
  m.listed = false;
  draw();
  assert(m.pin.hidden, 'departed or nearby rescue target');
});

test('three edge labels fit a short phone and rotate without per-frame measurement', t => {
  const { pins, draw, reads } = setup(t, 3);
  for (const m of pins) m.body.position.set(2, 0, 8);
  draw();
  draw();
  assert.equal(reads(), 1);
  const rows = pins.map(m => m.y).sort((a,b) => a-b);
  assert(rows[0] >= -40 && rows[2] <= 40);
  assert(rows[1] - rows[0] >= 38 && rows[2] - rows[1] >= 38);
  window.innerWidth = 375;
  window.innerHeight = 932;
  draw();
  assert.equal(reads(), 2);
  assert(pins.every(m => m.x > 0 && m.x < 180));
});
