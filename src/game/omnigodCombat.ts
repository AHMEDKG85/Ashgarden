import { AnimeUniverseId, OMNIGOD_ABILITIES, OmnigodAbility } from '../data/omnigod';

export type OmnigodEffectKind =
  | 'void_domain'
  | 'shrine_domain'
  | 'hollow_purple'
  | 'bajrang_fist'
  | 'gatling_storm'
  | 'erasure_nova'
  | 'world_slash'
  | 'solar_inferno'
  | 'concept_freeze'
  | 'time_rewrite'
  | 'thunder_storm'
  | 'divine_barrier'
  | 'blink_swap'
  | 'gravity_well'
  | 'piercing_barrage';

export const DEFAULT_OMNIGOD_LOADOUT: readonly string[] = [
  'bl_almighty',
  'nb_omnipotence',
  'jjk_wcs',
  'csm_erasure',
  'op_gear5',
  'jj_ger',
  'db_zeno',
  'jjk_purple',
  'jjk_ms',
];

const EXACT_EFFECT_MAP: Readonly<Record<string, OmnigodEffectKind>> = {
  // Bleach (12)
  bl_almighty: 'time_rewrite',
  bl_ichimonji: 'world_slash',
  bl_kyoka: 'time_rewrite',
  bl_antithesis: 'divine_barrier',
  bl_miracle: 'divine_barrier',
  bl_balance: 'divine_barrier',
  bl_visionary: 'erasure_nova',
  bl_xaxis: 'world_slash',
  bl_zanka: 'solar_inferno',
  bl_katen: 'shrine_domain',
  bl_kenpachi: 'world_slash',
  bl_hyorinmaru: 'concept_freeze',

  // Naruto / Boruto (15)
  nb_omnipotence: 'time_rewrite',
  nb_reflection: 'divine_barrier',
  nb_senrigan: 'time_rewrite',
  nb_amenominaka: 'blink_swap',
  nb_sukunahikona: 'piercing_barrage',
  nb_daikokuten: 'gravity_well',
  nb_baryon: 'solar_inferno',
  nb_amenotejikara: 'blink_swap',
  nb_limbo: 'gatling_storm',
  nb_kamui: 'divine_barrier',
  nb_tsukuyomi: 'time_rewrite',
  nb_absorption: 'divine_barrier',
  nb_sixpaths: 'gravity_well',
  nb_susanoo: 'divine_barrier',
  nb_koto: 'time_rewrite',

  // Jujutsu Kaisen (16)
  jjk_limitless: 'divine_barrier',
  jjk_sixeyes: 'void_domain',
  jjk_purple: 'hollow_purple',
  jjk_shrine: 'shrine_domain',
  jjk_wcs: 'world_slash',
  jjk_comedian: 'erasure_nova',
  jjk_mahoraga: 'divine_barrier',
  jjk_copy: 'hollow_purple',
  jjk_csm: 'gravity_well',
  jjk_mahito: 'erasure_nova',
  jjk_yuki: 'gravity_well',
  jjk_hakari: 'divine_barrier',
  jjk_jacob: 'divine_barrier',
  jjk_construction: 'piercing_barrage',
  jjk_void: 'void_domain',
  jjk_ms: 'shrine_domain',

  // Chainsaw Man (15)
  csm_erasure: 'erasure_nova',
  csm_control: 'time_rewrite',
  csm_death: 'erasure_nova',
  csm_darkness: 'void_domain',
  csm_aging: 'time_rewrite',
  csm_falling: 'gravity_well',
  csm_weapon: 'world_slash',
  csm_famine: 'gravity_well',
  csm_cosmos: 'time_rewrite',
  csm_gun: 'piercing_barrage',
  csm_hell: 'shrine_domain',
  csm_doll: 'gatling_storm',
  csm_eternity: 'time_rewrite',
  csm_blood: 'piercing_barrage',
  csm_future: 'time_rewrite',

  // One Piece (15)
  op_gear5: 'erasure_nova',
  op_acoc: 'world_slash',
  op_futuresight: 'time_rewrite',
  op_ryuo: 'world_slash',
  op_bajrang: 'bajrang_fist',
  op_giant: 'bajrang_fist',
  op_lightning: 'thunder_storm',
  op_rubber: 'divine_barrier',
  op_snakeman: 'gatling_storm',
  op_boundman: 'bajrang_fist',
  op_gear2: 'blink_swap',
  op_gear3: 'bajrang_fist',
  op_redroc: 'solar_inferno',
  op_imagination: 'erasure_nova',
  op_gatling: 'gatling_storm',

  // JoJo's Bizarre Adventure (15)
  jj_ger: 'divine_barrier',
  jj_wou: 'divine_barrier',
  jj_gobeyond: 'piercing_barrage',
  jj_tusk: 'piercing_barrage',
  jj_d4c: 'divine_barrier',
  jj_mih: 'time_rewrite',
  jj_twoh: 'time_rewrite',
  jj_sp: 'time_rewrite',
  jj_kc: 'time_rewrite',
  jj_heavensdoor: 'time_rewrite',
  jj_btd: 'time_rewrite',
  jj_chariot: 'world_slash',
  jj_cream: 'erasure_nova',
  jj_weather: 'thunder_storm',
  jj_thehand: 'erasure_nova',

  // Dragon Ball (15)
  db_zeno: 'erasure_nova',
  db_whis: 'divine_barrier',
  db_hakai: 'erasure_nova',
  db_mui: 'divine_barrier',
  db_ue: 'solar_inferno',
  db_fusion: 'hollow_purple',
  db_timeskip: 'time_rewrite',
  db_timering: 'time_rewrite',
  db_immortality: 'divine_barrier',
  db_blackfrieza: 'world_slash',
  db_granolah: 'piercing_barrage',
  db_moro: 'gravity_well',
  db_it: 'blink_swap',
  db_toppo: 'solar_inferno',
  db_soulpunisher: 'erasure_nova',
};

export function hasExplicitOmnigodEffect(abilityId: string): boolean {
  return Object.prototype.hasOwnProperty.call(EXACT_EFFECT_MAP, abilityId);
}

export function getOmnigodEffectKind(abilityId: string): OmnigodEffectKind {
  const mapped = EXACT_EFFECT_MAP[abilityId];
  if (mapped) return mapped;
  const ab = OMNIGOD_ABILITIES.find((a) => a.id === abilityId);
  if (!ab) return 'erasure_nova';
  if (ab.category === 'defensive') return 'divine_barrier';
  if (ab.category === 'mental') return 'time_rewrite';
  if (ab.category === 'cosmic') return 'erasure_nova';
  return 'world_slash';
}

export function getOmnigodAbilityById(abilityId: string): OmnigodAbility {
  return OMNIGOD_ABILITIES.find((a) => a.id === abilityId) ?? OMNIGOD_ABILITIES[0];
}

export function getOmnigodAbilityCooldown(ability: OmnigodAbility): number {
  switch (ability.category) {
    case 'cosmic':
      return 1.35;
    case 'mental':
      return 1.15;
    case 'defensive':
      return 1.05;
    default:
      return 0.78;
  }
}

export function getOmnigodPhaseMultiplier(phase: number): {
  damage: number;
  radius: number;
  speed: number;
} {
  const clamped = Math.max(1, Math.min(5, Math.round(phase)));
  return {
    damage: 1 + (clamped - 1) * 0.45,
    radius: 1 + (clamped - 1) * 0.16,
    speed: 1 + (clamped - 1) * 0.1,
  };
}

export function getUniverseLoadout(universeId: AnimeUniverseId): string[] {
  return OMNIGOD_ABILITIES.filter((a) => a.universe === universeId)
    .slice(0, 9)
    .map((a) => a.id);
}
