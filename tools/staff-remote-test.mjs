// node --test tools/staff-remote-test.mjs
import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import { createHeld } from '../src/staff.js';
import { createDuelStaff } from '../src/duel-staff.js';
import { saveStaff, equipStaff } from '../src/staff/storage.js';
import { designs, options } from '../src/staff/catalog.js';
import { dyes } from '../src/staff/palette.js';
import { normalizeStaffCode, readStaffCode, staffCode } from '../src/staff/appearance.js';
import { createRemoteStaff } from '../src/staff/remote.js';

test('staff codes are stable, contain only catalogue parts and never include saved names', () => {
  assert.equal(staffCode(designs[9]), '199990');
  const baseline = designs[0];
  assert.equal(staffCode({ ...baseline, name:'a private label' }), staffCode(baseline));
  const codes = new Set();
  for (const shaft of options.shaft) for (const head of options.head)
    for (const core of options.core) for (const finish of options.finish) {
      const code = staffCode({ shaft, head, core, finish });
      assert.equal(code.length, 6);
      assert.deepEqual(readStaffCode(code), { shaft, head, core, finish, dye:'natural' });
      codes.add(code);
    }
  assert.equal(codes.size, Object.values(options).reduce((n, list) => n * list.length, 1));
  for (const dye of Object.keys(dyes)) {
    const code = staffCode({ ...baseline, dye });
    assert.equal(readStaffCode(code).dye, dye);
    assert.equal(normalizeStaffCode(code), code);
  }
  assert.equal(staffCode({ ...baseline, core:'unknown' }), '');
  assert.equal(staffCode(null), '');
  for (const code of [null, undefined, '', 199990, ['199990'], {}, '299990', '199998', '1B9990', '199990\n', '1 9990', '1zzzz0']) {
    assert.equal(readStaffCode(code), null);
    assert.equal(normalizeStaffCode(code), '');
  }
});

test('a late load or changed seat cannot leak a staff, queue or GPU resources', async t => {
  const pending = [];
  const original = globalThis.requestAnimationFrame;
  globalThis.requestAnimationFrame = callback => pending.push(callback);
  t.after(() => {
    if (original) globalThis.requestAnimationFrame = original;
    else delete globalThis.requestAnimationFrame;
  });
  const air = { uniforms: { uNow:{value:1}, uSun:{value:new THREE.Vector3(0,1,0)},
    uSunCol:{value:new THREE.Color()}, uSkyCol:{value:new THREE.Color()} } };
  const views = [0,1,2].map(() => createHeld({air, compact:true}));
  const peers = views.map(createRemoteStaff);
  const photo = i => views[i].group.getObjectByName('Workshop staff');
  const codes = designs.map(staffCode);
  const first = peers[0].set(codes[1]);
  peers[0].set('');
  await first;
  assert.equal(pending.length, 0);
  await Promise.all(peers.map((peer,i) => peer.set(codes[i])));
  assert.equal(pending.length, 1);
  peers[0].dispose();
  peers[1].set('');
  peers[2].set('');
  await peers[1].set(codes[9]);
  await peers[2].set(codes[4]);
  assert.equal(pending.length, 1);
  pending.shift()();
  assert.equal(photo(0), undefined);
  assert.equal(photo(1).userData.staffCode, codes[9]);
  assert.equal(photo(2), undefined, 'only one model built in a frame');
  pending.shift()();
  assert.equal(photo(2).userData.staffCode, codes[4]);
  const active = photo(1);
  await peers[1].set(codes[9]);
  assert.equal(photo(1), active);
  assert.equal(pending.length, 0);
  const releases = new Map();
  active.traverse(part => {
    for (const asset of [part.geometry,part.material]) if (asset && !releases.has(asset)) {
      releases.set(asset, 0);
      asset.addEventListener('dispose', () => releases.set(asset,releases.get(asset) + 1));
    }
  });
  peers[1].set('invalid');
  peers.forEach(peer => peer.dispose());
  await peers[0].set(codes[9]);
  assert.equal(pending.length, 0);
  assert.equal(active.parent, null);
  assert(releases.size > 0);
  for (const count of releases.values()) assert.equal(count, 1);
  for (const view of views) assert(view.group.children.every(o => o.visible));
});

test('Duel cosmetics stay with the current opponent and only resend on change or reconnect', async t => {
  const prior = globalThis.window;
  globalThis.window = new EventTarget();
  t.after(() => {
    if (prior) globalThis.window = prior;
    else delete globalThis.window;
  });
  const sent = [], other = { id:'rival' };
  const room = { send(data, options) { sent.push([data, options]); } };
  let visible;
  const pair = createDuelStaff({ equip(parts) {
    visible?.dispose();
    visible = parts;
  } });
  t.after(() => pair.clear());
  const tick = () => new Promise(resolve => setImmediate(resolve));
  const mine = staffCode(designs[2]), theirs = staffCode(designs[5]);
  saveStaff(0, designs[2]);
  pair.start(room, other);
  await tick();
  assert.deepEqual(sent, [[{ k:'staff', code:mine }, { to:'rival' }]]);
  pair.receive(room, 'spectator', theirs);
  pair.receive({}, other.id, theirs);
  await tick();
  assert(!visible);
  pair.receive(room, other.id, theirs);
  await tick();
  assert.equal(visible.group.userData.staffCode, theirs);
  const before = visible;
  pair.connection(room, false, other);
  pair.connection(room, true, other);
  pair.connection(room, true, other);
  pair.receive(room, other.id, theirs);
  await tick();
  assert.equal(visible, before);
  assert.deepEqual(sent, [sent[0], sent[0]]);
  equipStaff(-1);
  assert.deepEqual(sent[2], [{ k:'staff', code:'' }, { to:'rival' }]);
  pair.clear();
  assert(!visible);
  pair.receive(room, other.id, theirs);
  equipStaff(0);
  await tick();
  assert(!visible);
  assert.equal(sent.length, 3);
});
