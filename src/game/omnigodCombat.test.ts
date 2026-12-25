import assert from 'node:assert/strict';
import test from 'node:test';
import { OMNIGOD_ABILITIES, UNIVERSES } from '../data/omnigod';
import {
  DEFAULT_OMNIGOD_LOADOUT,
  getOmnigodAbilityCooldown,
  getOmnigodEffectKind,
  getOmnigodPhaseMultiplier,
  getUniverseLoadout,
  hasExplicitOmnigodEffect,
} from './omnigodCombat';

test('every single one of the 103 Omnigod abilities has an explicit playable 3D effect', () => {
  assert.equal(OMNIGOD_ABILITIES.length, 103);
  for (const ab of OMNIGOD_ABILITIES) {
    assert.equal(
      hasExplicitOmnigodEffect(ab.id),
      true,
      `Ability ${ab.id} (${ab.originalName}) is missing an explicit playable effect mapping`,
    );
    const kind = getOmnigodEffectKind(ab.id);
    assert.ok(kind.length > 0);
    assert.ok(getOmnigodAbilityCooldown(ab) > 0.5);
  }
});

test('default Omnigod loadout contains 9 valid unique abilities', () => {
  assert.equal(DEFAULT_OMNIGOD_LOADOUT.length, 9);
  assert.equal(new Set(DEFAULT_OMNIGOD_LOADOUT).size, 9);
  const validIds = new Set(OMNIGOD_ABILITIES.map((a) => a.id));
  for (const id of DEFAULT_OMNIGOD_LOADOUT) {
    assert.equal(validIds.has(id), true, `Default loadout ID ${id} not found`);
  }
});

test('every anime universe produces a 9-ability playable pack', () => {
  for (const u of UNIVERSES) {
    const pack = getUniverseLoadout(u.id);
    assert.equal(pack.length, 9, `Universe ${u.id} did not yield 9 abilities`);
    assert.equal(new Set(pack).size, 9);
  }
});

test('transformation phase multipliers scale strictly upward from phase 1 to 5', () => {
  let prevDamage = 0;
  let prevRadius = 0;
  for (let p = 1; p <= 5; p++) {
    const m = getOmnigodPhaseMultiplier(p);
    assert.ok(m.damage > prevDamage);
    assert.ok(m.radius > prevRadius);
    prevDamage = m.damage;
    prevRadius = m.radius;
  }
});
