import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ANIME_SPELLS,
  ELEMENTAL_SPELLS,
  SPELLS,
  computeSpellImpact,
  getBossPhase,
  getChargeRatio,
  getDeckSpells,
  resolveElementalCombo,
} from './spells';
import {
  POND_CENTER,
  STONE_CIRCLE_CENTER,
  WATER_LEVEL,
  clampToPlayableArea,
  getGroundHeight,
  getGroundNormal,
  getPathCenterX,
  getPathFactor,
  getPondFactor,
} from './terrain';

test('both Elemental and Anime decks contain 9 unique slots ordered 1..9', () => {
  assert.equal(ELEMENTAL_SPELLS.length, 9);
  assert.equal(ANIME_SPELLS.length, 9);
  assert.equal(SPELLS.length, 18);
  assert.deepEqual(ELEMENTAL_SPELLS.map((s) => s.slot), [1, 2, 3, 4, 5, 6, 7, 8, 9]);
  assert.deepEqual(ANIME_SPELLS.map((s) => s.slot), [1, 2, 3, 4, 5, 6, 7, 8, 9]);
  assert.equal(getDeckSpells('anime')[0].id, 'hollow_purple');
  assert.equal(getDeckSpells('elemental')[0].id, 'lightning');
});

test('anime powers carry expected anime origins and high impact scaling', () => {
  const hollow = computeSpellImpact('hollow_purple', 1);
  const bajrang = computeSpellImpact('bajrang_gun', 1);
  assert.ok(hollow.damage > 140);
  assert.ok(bajrang.damage > 180);
  assert.equal(ANIME_SPELLS.find((s) => s.id === 'hollow_purple')?.animeOrigin, 'Jujutsu Kaisen');
  assert.equal(ANIME_SPELLS.find((s) => s.id === 'bajrang_gun')?.animeOrigin, 'One Piece');
});

test('charge ratio clamps cleanly between 0 and 1', () => {
  assert.equal(getChargeRatio(-1, 1.5), 0);
  assert.equal(getChargeRatio(0.75, 1.5), 0.5);
  assert.equal(getChargeRatio(4.0, 1.5), 1);
});

test('charged fire deals substantially more damage and radius than tap fire', () => {
  const tap = computeSpellImpact('fire', 0);
  const full = computeSpellImpact('fire', 1);
  assert.ok(full.damage > tap.damage * 2);
  assert.ok(full.radius > tap.radius * 1.5);
  assert.ok(full.scale > tap.scale * 2);
});

test('elemental and anime combos resolve accurately across interactions', () => {
  assert.equal(resolveElementalCombo('wind', 'fire')?.id, 'fire_tornado');
  assert.equal(resolveElementalCombo('rasenshuriken', 'fire')?.id, 'fire_tornado');
  assert.equal(resolveElementalCombo('frost', 'fire')?.id, 'steam_blast');
  assert.equal(resolveElementalCombo('amaterasu', 'ice')?.id, 'steam_blast');
  assert.equal(resolveElementalCombo('lightning', 'water')?.id, 'arc_storm');
  assert.equal(resolveElementalCombo('hollow_purple', 'none', true)?.id, 'void_nova');
  assert.equal(resolveElementalCombo('getsuga_tenshou', 'ice')?.id, 'glacial_shatter');
  assert.equal(resolveElementalCombo('stone', 'none', false), null);
});

test('boss phases step down at 66% and 33% HP', () => {
  assert.equal(getBossPhase(100, 100), 1);
  assert.equal(getBossPhase(67, 100), 1);
  assert.equal(getBossPhase(60, 100), 2);
  assert.equal(getBossPhase(30, 100), 3);
  assert.equal(getBossPhase(0, 100), 3);
});

test('terrain heightfield places stone circle on a raised hill and pond below water', () => {
  const hillHeight = getGroundHeight(STONE_CIRCLE_CENTER.x, STONE_CIRCLE_CENTER.z);
  const spawnHeight = getGroundHeight(1, 10);
  const pondHeight = getGroundHeight(POND_CENTER.x, POND_CENTER.z);

  assert.ok(hillHeight > spawnHeight + 1.5);
  assert.ok(pondHeight < WATER_LEVEL - 0.5);
  assert.equal(getPondFactor(POND_CENTER.x, POND_CENTER.z), 1);
  assert.equal(getPondFactor(20, 20), 0);
});

test('winding dirt path factor peaks at path center and fades to zero away from it', () => {
  const z = 5;
  const cx = getPathCenterX(z);
  assert.ok(getPathFactor(cx, z) > 0.9);
  assert.equal(getPathFactor(cx + 12, z), 0);
});

test('ground normal is unit length and points predominantly upward', () => {
  const n = getGroundNormal(0, 0);
  const len = Math.hypot(n.x, n.y, n.z);
  assert.ok(Math.abs(len - 1) < 1e-4);
  assert.ok(n.y > 0.85);
});

test('clampToPlayableArea keeps distant coordinates inside meadow perimeter', () => {
  const inside = clampToPlayableArea(5, 5);
  assert.equal(inside.clamped, false);

  const outside = clampToPlayableArea(120, 0);
  assert.equal(outside.clamped, true);
  assert.ok(Math.hypot(outside.x, outside.z) <= 55);
});
