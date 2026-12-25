import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  CORE_FUSIONS,
  OMNIGOD_ABILITIES,
  OMNIGOD_IDENTITY,
  TOP_10_DEFENSES,
  TOP_20_ULTIMATES,
  TRANSFORMATION_PHASES,
  UNIVERSES,
  fuseAbilities,
} from './omnigod';

test('omnigod encyclopedia contains all 103 unique abilities across all 7 anime universes', () => {
  assert.equal(UNIVERSES.length, 7);
  assert.equal(OMNIGOD_ABILITIES.length, 103);

  const ids = new Set(OMNIGOD_ABILITIES.map((a) => a.id));
  assert.equal(ids.size, 103, 'every ability id must be unique');

  const expectedCounts: Record<string, number> = {
    bleach: 12,
    naruto: 15,
    jjk: 16,
    chainsaw: 15,
    onepiece: 15,
    jojo: 15,
    dragonball: 15,
  };
  for (const u of UNIVERSES) {
    const actual = OMNIGOD_ABILITIES.filter((a) => a.universe === u.id).length;
    assert.equal(actual, expectedCounts[u.id], `count mismatch for ${u.id}`);
    assert.equal(u.count, actual);
  }
});

test('every ability documents owner, original mechanism, evolved name, and evolved mechanism', () => {
  for (const a of OMNIGOD_ABILITIES) {
    assert.ok(a.originalName.length > 0);
    assert.ok(a.owner.length > 0);
    assert.ok(a.originalMechanism.length > 10);
    assert.ok(a.evolvedName.length > 0);
    assert.ok(a.evolvedNameAr.length > 0);
    assert.ok(a.evolvedMechanism.length > 10);
  }
});

test('non-canon game ability The World Over Heaven carries an explicit canonNote', () => {
  const twoh = OMNIGOD_ABILITIES.find((a) => a.id === 'jj_twoh');
  assert.ok(twoh);
  assert.ok(twoh.canonNote && twoh.canonNote.includes('Eyes of Heaven'));
});

test('encyclopedia includes 10 core fusions, 5 phases, Top 20 ultimates, Top 10 defenses, and 14 immunities', () => {
  assert.equal(CORE_FUSIONS.length, 10);
  assert.equal(TRANSFORMATION_PHASES.length, 5);
  assert.equal(TOP_20_ULTIMATES.length, 20);
  assert.equal(TOP_10_DEFENSES.length, 10);
  assert.equal(OMNIGOD_IDENTITY.immunities.length, 14);
});

test('custom fuseAbilities combines abilities across universes cleanly', () => {
  const result = fuseAbilities(['bl_almighty', 'jjk_limitless', 'db_zeno']);
  assert.ok(result.name.startsWith('Absolute '));
  assert.equal(result.universes.length, 3);
  assert.ok(result.effect.includes('Yhwach'));
  assert.ok(result.effect.includes('Satoru Gojo'));
  assert.ok(result.effect.includes('Zeno'));
});
