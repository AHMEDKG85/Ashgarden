// node tools/staff-storage-check.mjs
import assert from 'node:assert/strict';
import { dyes } from '../src/staff/palette.js';
import { categories, options, names, designs, choices, sameDesign } from '../src/staff/catalog.js';

const key = 'small-magic.staff.1';
const staff = {
  shaft: 'elderwood', head: 'crescent', core: 'amethyst',
  finish: 'gold', name: 'The Astral Thorn',
};
const empty = { slots: [null, null, null, null], active: -1 };
const page = globalThis.window = new EventTarget();
let changes = 0, value = null, full = false, version = 0;
page.addEventListener('sm-staff-change', () => changes++);
const fresh = () => import('../src/staff/storage.js?page=' + ++version);
Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
  getItem(k) { assert.equal(k, key); return value; },
  setItem(k, data) {
    assert.equal(k, key);
    if (full) throw Error('full');
    value = data;
  },
} });

const store = await fresh();
assert.deepEqual(store.getRack(), empty);
assert.equal(store.getEquipped(), null);
assert.equal(value, null);
assert.equal(store.equipStaff(1), false);
const draft = { ...staff, name: '\tThe  Astral\nThorn ', extra: {}, trail: 'violet' };
assert.equal(store.saveStaff(0, draft), true);
draft.head = 'wings';
store.getEquipped().core = 'sprite';
store.getRack().slots[0].name = '';
assert.deepEqual(store.getEquipped(), staff);
assert.equal(store.saveStaff(0, staff), true);
assert.equal(store.saveStaff(0, { ...staff, dye: 'natural' }), true);
assert.deepEqual(JSON.parse(value).slots[0], staff);
assert.equal(store.equipStaff(0), true);
assert.equal(changes, 1);

for (const i of [4, 1.5, -2, '0', null, NaN, Infinity]) {
  assert.equal(store.equipStaff(i), false);
  assert.equal(store.saveStaff(i, staff), false);
}
assert.equal(store.saveStaff(-1, staff), false);
for (const field of ['shaft', 'head', 'core', 'finish', 'dye']) {
  assert.equal(store.saveStaff(0, { ...staff, [field]: 'unknown' }), false);
}
for (const dye of [null, ['blush'], {}, 'toString', '__proto__']) {
  assert.equal(store.saveStaff(0, { ...staff, dye }), false);
}
assert.equal(changes, 1);
assert.deepEqual(store.getEquipped(), staff);
for (const [slot, core] of ['solar', 'singularity', 'storm'].entries()) {
  assert.equal(store.saveStaff(slot + 1, { ...staff, core }), true);
  assert.equal(store.getEquipped().core, core);
}
const restored = await fresh();
assert.equal(restored.getRack().active, 3);
assert.equal(restored.getEquipped().core, 'storm');
assert.equal(restored.equipStaff(1), true);
assert.equal(restored.getEquipped().core, 'solar');
assert.equal(restored.equipStaff(-1), true);
assert.equal((await fresh()).getEquipped(), null);
assert.equal(restored.getRack().slots.filter(Boolean).length, 4);

// Keep the old IDs independent of today's catalog. A dropped option should
// fail this migration test even if the menu and storage agree on its removal.
const classic = { ...staff, name: 'Briar & Rose', dye: 'blush' };
const legacyParts = [
  ['elderwood', 'orrery', 'solar', 'gold', 'amber'],
  ['willow', 'spire', 'moon', 'verdigris', 'jade'],
  ['rosewood', 'bloom', 'rose', 'champagne', 'petals'],
  ['birch', 'wings', 'amethyst', 'silver', 'azure'],
  ['ironwood', 'thorn', 'storm', 'blacksteel', 'cinder'],
  ['obsidian', 'crescent', 'singularity', 'copper', 'violet'],
  ['elderwood', 'spire', 'sprite', 'gold', 'off'],
  ['clockwork', 'escapement', 'hourglass', 'damascus', 'off'],
];
for (const [shaft, head, core, finish, trail] of legacyParts) {
  const old = { ...classic, shaft, head, core, finish, trail };
  const expected = { ...classic, shaft, head, core: core === 'sprite' ? 'moon' : core === 'hourglass' ? 'dial' : core, finish };
  const slots = [staff, null, expected, null];
  const legacy = JSON.stringify({ slots: [{ ...staff, trail: 'off' }, null, old, null], active: 2 });
  value = legacy;
  const migrated = await fresh();
  assert.deepEqual(migrated.getEquipped(), expected);
  assert.deepEqual(migrated.getRack(), { slots, active: 2 });
  // Reading a rack shouldn't write it. Changing the equipped slot should
  // normalize every staff, including those that weren't edited.
  assert.equal(value, legacy);
  assert.equal(migrated.equipStaff(0), true);
  assert.deepEqual(JSON.parse(value), { slots, active: 0 });
  assert.deepEqual((await fresh()).getRack(), { slots, active: 0 });
}

const colors = ['blush', 'ivory', 'teal', 'wine', 'night', 'lilac', 'moss'];
assert.deepEqual(Object.keys(dyes).sort(), [...colors].sort());
for (const part of ['wood', 'leather']) {
  const swatches = colors.map(dye => dyes[dye][part]);
  assert(swatches.every(color => /^#[0-9a-f]{6}$/i.test(color)));
  assert.equal(new Set(swatches).size, colors.length);
}
const catalogStore = await fresh();
async function roundTrip(design) {
  const expected = { ...design };
  if (expected.dye === 'natural') delete expected.dye;
  assert.equal(catalogStore.saveStaff(3, design), true, JSON.stringify(design));
  assert.deepEqual(catalogStore.getEquipped(), expected);
  assert.deepEqual(JSON.parse(value).slots[3], expected);
  assert.deepEqual((await fresh()).getEquipped(), expected);
}
for (const dye of colors) await roundTrip({ ...staff, dye });
assert.deepEqual(Object.keys(options).sort(), ['core', 'finish', 'head', 'shaft']);
assert.deepEqual(Object.keys(categories).sort(), ['core', 'designs', 'finish', 'head', 'shaft']);
for (const [field, ids] of Object.entries(options)) {
  assert(ids.length >= 12, 'incomplete ' + field + ' catalog');
  assert.equal(new Set(ids).size, ids.length, 'duplicate ' + field + ' IDs');
  const rows = choices(field, { ...classic });
  assert.deepEqual(rows.map(row => row.id), ids);
  for (const { id, label, config } of rows) {
    assert(label?.trim() && label === names[id], 'missing label for ' + id);
    assert.equal(config[field], id);
    assert.equal(config.name, classic.name);
    assert.equal(config.dye ?? 'natural', field === 'shaft' && id !== classic.shaft ? 'natural' : classic.dye);
    assert(!Object.hasOwn(config, 'trail'));
    await roundTrip(config);
  }
}
assert(designs.length >= 12);
assert.equal(new Set(designs.map(d => d.name)).size, designs.length, 'duplicate design names');
const presets = choices('designs', classic);
assert.equal(presets.length, designs.length);
for (const [i, design] of designs.entries()) {
  assert(!Object.hasOwn(design, 'trail'));
  assert.equal(presets[i].label, design.name);
  assert.equal(presets[i].config.name, classic.name);
  assert(sameDesign(presets[i].config, design));
  assert.equal(designs.filter(d => sameDesign(d, design)).length, 1, 'duplicate preset ' + design.name);
  await roundTrip(design);
}

for (value of ['bad JSON', 'null', '{"slots":false}', JSON.stringify({ slots: { 0: staff }, active: 0 })]) {
  assert.deepEqual((await fresh()).getRack(), empty);
}
value = JSON.stringify({ slots: [null, { ...staff, core: [] }, staff, null, staff], active: 1 });
const repaired = await fresh();
assert.deepEqual(repaired.getRack(), { slots: [null, null, staff, null], active: -1 });
assert.equal(repaired.getEquipped(), null);
full = true;
const eventCount = changes;
assert.equal(repaired.saveStaff(3, { ...staff, core: 'sprite', name: '🪄'.repeat(80) }), false);
assert.equal(repaired.getEquipped().name, '🪄'.repeat(40));
assert.equal(repaired.equipStaff(2), false);
assert.deepEqual(repaired.getEquipped(), staff);
full = false;
assert.equal(repaired.equipStaff(2), true);
assert.equal(changes, eventCount + 2);
assert.equal((await fresh()).getRack().slots[3].core, 'moon');

Object.defineProperty(globalThis, 'localStorage', { get() { throw Error('denied'); } });
const privatePage = await fresh();
assert.deepEqual(privatePage.getRack(), empty);
assert.equal(privatePage.saveStaff(0, { ...staff, name: '\u0000<>\u202e' }), false);
assert.deepEqual(privatePage.getEquipped(), staff);
assert.equal(privatePage.equipStaff(-1), false);
assert.equal(privatePage.getEquipped(), null);
console.log('Staff storage passed.', designs.length, 'designs,', Object.values(options).flat().length,
  'parts, old trails and cores, dyes, migration, reload, original, change events and memory fallback.');
