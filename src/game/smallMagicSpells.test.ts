import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_SMALL_MAGIC_RIBBON,
  SMALL_MAGIC_MAP,
  SMALL_MAGIC_SPELLS,
} from './smallMagicSpells';
import { CANAL_BRIDGE_X, getRiverCenterZ } from './canalTown';
import { getGroundHeight, WATER_LEVEL } from './terrain';

test('Small Magic grimoire contains all 24 unique spells matching the Spellbook screenshot', () => {
  assert.equal(SMALL_MAGIC_SPELLS.length, 24);
  const ids = new Set(SMALL_MAGIC_SPELLS.map((s) => s.id));
  assert.equal(ids.size, 24);
  assert.equal(SMALL_MAGIC_SPELLS[0].id, 'fire');
  assert.equal(SMALL_MAGIC_SPELLS[19].id, 'blue');
  assert.equal(SMALL_MAGIC_SPELLS[22].id, 'purple');
  assert.equal(SMALL_MAGIC_SPELLS[23].id, 'rift');
});

test('default ribbon contains the 9 iconic video hotbar spells', () => {
  assert.equal(DEFAULT_SMALL_MAGIC_RIBBON.length, 9);
  assert.equal(DEFAULT_SMALL_MAGIC_RIBBON[0], 'purple');
  assert.equal(DEFAULT_SMALL_MAGIC_RIBBON[1], 'zeus_spear');
  assert.equal(DEFAULT_SMALL_MAGIC_RIBBON[2], 'shrine');
  assert.equal(DEFAULT_SMALL_MAGIC_RIBBON[3], 'doom');
  assert.equal(DEFAULT_SMALL_MAGIC_RIBBON[4], 'rift');
  assert.equal(DEFAULT_SMALL_MAGIC_RIBBON[5], 'blue');
  DEFAULT_SMALL_MAGIC_RIBBON.forEach((id) => {
    assert.ok(SMALL_MAGIC_MAP[id], `Missing ribbon spell ${id}`);
  });
});

test('canal river channel dips below water level beneath the stone bridge', () => {
  const rz = getRiverCenterZ(CANAL_BRIDGE_X);
  const bedY = getGroundHeight(CANAL_BRIDGE_X, rz);
  assert.ok(bedY < WATER_LEVEL - 0.1, `Expected riverbed ${bedY} < ${WATER_LEVEL - 0.1}`);
});
