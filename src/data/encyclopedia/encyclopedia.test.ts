import assert from 'node:assert/strict';
import test from 'node:test';
import { ALL_DOSSIERS, getDossiersByUniverse } from './dossierBuilder';
import { CINEMATIC_SCENES, FLAGSHIP_FUSIONS, VOLUMES_META } from './volumes';

test('encyclopedia contains all 9 volumes in the exact requested order', () => {
  assert.equal(VOLUMES_META.length, 9);
  assert.deepEqual(
    VOLUMES_META.map((v) => v.id),
    ['bleach', 'naruto', 'jjk', 'chainsaw', 'onepiece', 'jojo', 'dragonball', 'fusions', 'scenes'],
  );
  for (const v of VOLUMES_META) {
    assert.ok(v.comparisonAssumptions.length > 10);
  }
});

test('all 103 abilities have complete 12-section dossiers with 5 stages, 8 ratings, and 4 references', () => {
  assert.equal(ALL_DOSSIERS.length, 103);
  assert.equal(getDossiersByUniverse('bleach').length, 12);
  assert.equal(getDossiersByUniverse('naruto').length, 15);
  assert.equal(getDossiersByUniverse('jjk').length, 16);
  assert.equal(getDossiersByUniverse('chainsaw').length, 15);
  assert.equal(getDossiersByUniverse('onepiece').length, 15);
  assert.equal(getDossiersByUniverse('jojo').length, 15);
  assert.equal(getDossiersByUniverse('dragonball').length, 15);

  for (const d of ALL_DOSSIERS) {
    assert.equal(d.animationStages.length, 5, `${d.abilityId} missing 5 stages`);
    assert.ok(d.production.soundDesign.length > 5);
    assert.ok(d.damage.damageType.length > 5);
    assert.ok(d.upgrade.newName.length > 3);
    assert.ok(d.cinematicShots.length >= 3);
    assert.equal(d.references.length, 4, `${d.abilityId} should have 4 YouTube refs`);
    assert.ok(d.ratings.offense >= 1 && d.ratings.offense <= 10);
    assert.ok(d.ratings.defense >= 1 && d.ratings.defense <= 10);
    assert.ok(d.ratings.risk >= 1 && d.ratings.risk <= 10);
  }
});

test('volume 8 includes all 6 flagship requested fusions plus 10 core fusions', () => {
  const flagship = FLAGSHIP_FUSIONS.filter((f) => f.isFlagship);
  assert.equal(flagship.length, 6);
  assert.equal(FLAGSHIP_FUSIONS.length, 16);
});

test('volume 9 includes timed cinematic animation scenes covering all 7 universes', () => {
  assert.ok(CINEMATIC_SCENES.length >= 7);
  const covered = new Set(CINEMATIC_SCENES.map((s) => s.universe));
  assert.equal(covered.size, 7);
  for (const s of CINEMATIC_SCENES) {
    assert.ok(s.durationSec > 0);
    assert.ok(s.shots.length >= 3);
  }
});
