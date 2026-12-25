import { ElementalCombo, SpellDeck, SpellDefinition, SpellId, SurfaceElement } from './types';

export const ELEMENTAL_SPELLS: readonly SpellDefinition[] = [
  {
    id: 'lightning',
    deck: 'elemental',
    slot: 1,
    name: 'Lightning',
    shortRole: 'Snap arc bolt',
    chargeEffect: 'Hold for storm chain strike',
    comboHint: 'Chains wildly across water and ice',
    color: '#7dd3fc',
    glowColor: '#bae6fd',
    cooldown: 0.3,
    maxChargeTime: 0.9,
    damage: 20,
    radius: 2.5,
    knockback: 8,
  },
  {
    id: 'fire',
    deck: 'elemental',
    slot: 2,
    name: 'Fire',
    shortRole: 'Charged magma orb',
    chargeEffect: 'Hold to grow into a solar meteor',
    comboHint: 'Ignites grass · +Wind = Fire Tornado',
    color: '#fb923c',
    glowColor: '#fde047',
    cooldown: 0.38,
    maxChargeTime: 1.5,
    damage: 26,
    radius: 3.8,
    knockback: 12,
  },
  {
    id: 'ward',
    deck: 'elemental',
    slot: 3,
    name: 'Ward',
    shortRole: 'Reflective barrier',
    chargeEffect: 'Hold to sustain shield · Right-Click anytime',
    comboHint: 'Parries spells back at the caster',
    color: '#e6cf8b',
    glowColor: '#fef08a',
    cooldown: 0.22,
    maxChargeTime: 0.6,
    isDefensive: true,
    damage: 12,
    radius: 3.0,
    knockback: 15,
  },
  {
    id: 'stone',
    deck: 'elemental',
    slot: 4,
    name: 'Stone',
    shortRole: 'Raise cover or boulder',
    chargeEffect: 'Hold to hurl a massive shattering boulder',
    comboHint: 'Tap F anytime for a quick Wall of Stone',
    color: '#c2a67d',
    glowColor: '#e7d5b8',
    cooldown: 0.58,
    maxChargeTime: 1.0,
    damage: 28,
    radius: 3.2,
    knockback: 16,
  },
  {
    id: 'cleave',
    deck: 'elemental',
    slot: 5,
    name: 'Cleave',
    shortRole: 'Dimensional slash',
    chargeEffect: 'Hold for a wide twin reality cut',
    comboHint: 'Slices towers & stone arches clean apart',
    color: '#f87171',
    glowColor: '#fecaca',
    cooldown: 0.45,
    maxChargeTime: 0.85,
    damage: 34,
    radius: 7.2,
    knockback: 14,
  },
  {
    id: 'frost',
    deck: 'elemental',
    slot: 6,
    name: 'Frost',
    shortRole: 'Ice shard beam',
    chargeEffect: 'Hold to freeze ground, water & foes',
    comboHint: '+Fire = Steam Blast',
    color: '#67e8f9',
    glowColor: '#cffafe',
    cooldown: 0.12,
    maxChargeTime: 0.8,
    isHoldStream: true,
    damage: 14,
    radius: 3.6,
    knockback: 5,
  },
  {
    id: 'wind',
    deck: 'elemental',
    slot: 7,
    name: 'Wind',
    shortRole: 'Gale force pulse',
    chargeEffect: 'Hold for a roaring cyclone gust',
    comboHint: '+Fire = Fire Tornado',
    color: '#a7f3d0',
    glowColor: '#ecfdf5',
    cooldown: 0.4,
    maxChargeTime: 0.9,
    damage: 12,
    radius: 8.5,
    knockback: 24,
  },
  {
    id: 'singularity',
    deck: 'elemental',
    slot: 8,
    name: 'Singularity',
    shortRole: 'Gravity black hole',
    chargeEffect: 'Hold for wider pull and violent collapse',
    comboHint: 'Pulls stone rubble, embers & foes inward',
    color: '#c084fc',
    glowColor: '#f5d0fe',
    cooldown: 2.0,
    maxChargeTime: 1.2,
    damage: 46,
    radius: 14.5,
    knockback: 20,
  },
  {
    id: 'rewind',
    deck: 'elemental',
    slot: 9,
    name: 'Rewind',
    shortRole: 'Reverse time',
    chargeEffect: 'Restores shattered ruins, trees & meadows',
    comboHint: 'Undoes destruction smoothly in place',
    color: '#fcd34d',
    glowColor: '#fef9c3',
    cooldown: 0.85,
    maxChargeTime: 0.8,
    damage: 0,
    radius: 42,
    knockback: 0,
  },
] as const;

export const ANIME_SPELLS: readonly SpellDefinition[] = [
  {
    id: 'hollow_purple',
    deck: 'anime',
    slot: 1,
    name: 'Hollow Purple',
    animeOrigin: 'Jujutsu Kaisen',
    shortRole: 'Erase everything sphere',
    chargeEffect: 'Fuses Red & Blue into a massive tearing void orb',
    comboHint: 'Obliterates entire towers in one devastating line',
    color: '#a855f7',
    glowColor: '#f5d0fe',
    cooldown: 1.6,
    maxChargeTime: 1.1,
    damage: 78,
    radius: 8.2,
    knockback: 28,
  },
  {
    id: 'malevolent_shrine',
    deck: 'anime',
    slot: 2,
    name: 'Malevolent Shrine',
    animeOrigin: 'Jujutsu Kaisen',
    shortRole: 'Domain barrage of cuts',
    chargeEffect: 'Summons a crimson shrine & slices the entire area',
    comboHint: 'Auto-slashes enemies & every structure inside',
    color: '#ef4444',
    glowColor: '#fca5a5',
    cooldown: 3.0,
    maxChargeTime: 0.8,
    damage: 85,
    radius: 17,
    knockback: 18,
  },
  {
    id: 'unlimited_void',
    deck: 'anime',
    slot: 3,
    name: 'Unlimited Void',
    animeOrigin: 'Jujutsu Kaisen',
    shortRole: 'Starlight freeze domain',
    chargeEffect: 'Traps foes inside a cosmic ring & stuns them',
    comboHint: 'Stops Hyperion or Erebus cold for 4.5s',
    color: '#60a5fa',
    glowColor: '#e0f2fe',
    cooldown: 3.2,
    maxChargeTime: 0.7,
    damage: 42,
    radius: 22,
    knockback: 8,
  },
  {
    id: 'bajrang_gun',
    deck: 'anime',
    slot: 4,
    name: 'Bajrang Gun',
    animeOrigin: 'One Piece',
    shortRole: 'Giant Gear 5 fist slam',
    chargeEffect: 'Drops a colossal Haki-clad fist from the sky',
    comboHint: 'Cataclysmic crater shockwave + lightning sparks',
    color: '#f97316',
    glowColor: '#fef08a',
    cooldown: 2.4,
    maxChargeTime: 1.0,
    damage: 92,
    radius: 12.5,
    knockback: 34,
  },
  {
    id: 'jet_gatling',
    deck: 'anime',
    slot: 5,
    name: 'Jet Gatling',
    animeOrigin: 'One Piece',
    shortRole: 'Rapid Haki fist storm',
    chargeEffect: 'Unleashes 14 blistering shockwave fists forward',
    comboHint: 'Shreds armor, bosses, and watchtowers rapidly',
    color: '#fb7185',
    glowColor: '#fecdd3',
    cooldown: 1.3,
    maxChargeTime: 0.7,
    damage: 58,
    radius: 5.5,
    knockback: 22,
  },
  {
    id: 'kamehameha',
    deck: 'anime',
    slot: 6,
    name: 'Kamehameha',
    animeOrigin: 'Dragon Ball',
    shortRole: 'Massive azure energy beam',
    chargeEffect: 'Hold to overcharge beam width and damage',
    comboHint: 'Pierces through ruins and slams the horizon',
    color: '#38bdf8',
    glowColor: '#f0f9ff',
    cooldown: 1.8,
    maxChargeTime: 1.35,
    damage: 82,
    radius: 7.0,
    knockback: 30,
  },
  {
    id: 'rasenshuriken',
    deck: 'anime',
    slot: 7,
    name: 'Rasenshuriken',
    animeOrigin: 'Naruto',
    shortRole: 'Wind blade vortex bomb',
    chargeEffect: 'Hurls a spinning turbine orb that erupts into blades',
    comboHint: '+Fire creates an apocalyptic Fire Cyclone',
    color: '#2dd4bf',
    glowColor: '#ccfbf1',
    cooldown: 1.6,
    maxChargeTime: 1.0,
    damage: 68,
    radius: 9.8,
    knockback: 24,
  },
  {
    id: 'getsuga_tenshou',
    deck: 'anime',
    slot: 8,
    name: 'Getsuga Tenshou',
    animeOrigin: 'Bleach',
    shortRole: 'Crescent moon slash wave',
    chargeEffect: 'Launches a soaring black-gold spiritual crescent',
    comboHint: 'Wide wave cleaves every stone block in its arc',
    color: '#fbbf24',
    glowColor: '#1f1024',
    cooldown: 1.25,
    maxChargeTime: 0.9,
    damage: 64,
    radius: 8.4,
    knockback: 26,
  },
  {
    id: 'amaterasu',
    deck: 'anime',
    slot: 9,
    name: 'Amaterasu',
    animeOrigin: 'Naruto',
    shortRole: 'Eternal black flames',
    chargeEffect: 'Ignites inextinguishable black-violet hellfire',
    comboHint: 'Burns persistently across ground & enemies',
    color: '#818cf8',
    glowColor: '#11101d',
    cooldown: 1.4,
    maxChargeTime: 0.75,
    damage: 54,
    radius: 6.8,
    knockback: 10,
  },
] as const;

export const SPELLS: readonly SpellDefinition[] = [...ELEMENTAL_SPELLS, ...ANIME_SPELLS];

export const SPELL_MAP: Record<SpellId, SpellDefinition> = SPELLS.reduce(
  (acc, spell) => {
    acc[spell.id] = spell;
    return acc;
  },
  {} as Record<SpellId, SpellDefinition>,
);

export function getDeckSpells(deck: SpellDeck): readonly SpellDefinition[] {
  return deck === 'anime' ? ANIME_SPELLS : ELEMENTAL_SPELLS;
}

export const ELEMENTAL_COMBOS: readonly ElementalCombo[] = [
  {
    id: 'fire_tornado',
    name: 'Fire Tornado',
    description: 'Cast Wind or Rasenshuriken into Fire to ignite a roaring vortex.',
    bonusScore: 250,
    color: '#fb923c',
  },
  {
    id: 'steam_blast',
    name: 'Steam Blast',
    description: 'Cast Frost onto Fire (or Fire onto Ice) for a scalding detonation.',
    bonusScore: 200,
    color: '#e2e8f0',
  },
  {
    id: 'arc_storm',
    name: 'Storm Conduit',
    description: 'Cast Lightning onto Water or Ice to chain electric arcs.',
    bonusScore: 180,
    color: '#7dd3fc',
  },
  {
    id: 'void_nova',
    name: 'Solar Collapse',
    description: 'Feed Fire or Hollow Purple into a Singularity for a supernova.',
    bonusScore: 360,
    color: '#c084fc',
  },
  {
    id: 'glacial_shatter',
    name: 'Glacial Shatter',
    description: 'Cleave or Getsuga Tenshou frozen ruins into crystal shards.',
    bonusScore: 220,
    color: '#67e8f9',
  },
  {
    id: 'domain_clash',
    name: 'Domain Resonance',
    description: 'Trigger Malevolent Shrine or Unlimited Void while boss is active.',
    bonusScore: 400,
    color: '#ef4444',
  },
] as const;

export function getChargeRatio(holdSeconds: number, maxChargeTime: number): number {
  if (maxChargeTime <= 0) return 0;
  return Math.max(0, Math.min(1, holdSeconds / maxChargeTime));
}

export function computeSpellImpact(
  spellId: SpellId,
  chargeRatio: number,
): { damage: number; radius: number; knockback: number; scale: number } {
  const spell = SPELL_MAP[spellId];
  const clamped = Math.max(0, Math.min(1, chargeRatio));
  const powerCurve = 1 + clamped * 1.45;
  return {
    damage: Math.round(spell.damage * (1 + clamped * 1.25)),
    radius: spell.radius * (1 + clamped * 0.85),
    knockback: spell.knockback * powerCurve,
    scale: 1 + clamped * 1.55,
  };
}

export function resolveElementalCombo(
  incomingSpell: SpellId,
  surface: SurfaceElement,
  nearBlackHole = false,
): ElementalCombo | null {
  if (nearBlackHole && (incomingSpell === 'fire' || incomingSpell === 'hollow_purple')) {
    return ELEMENTAL_COMBOS[3]; // Solar Collapse
  }
  if (
    ((incomingSpell === 'wind' || incomingSpell === 'rasenshuriken') && surface === 'fire') ||
    (incomingSpell === 'fire' && surface === 'steam')
  ) {
    return ELEMENTAL_COMBOS[0]; // Fire Tornado
  }
  if (
    (incomingSpell === 'frost' && surface === 'fire') ||
    ((incomingSpell === 'fire' || incomingSpell === 'amaterasu') && surface === 'ice')
  ) {
    return ELEMENTAL_COMBOS[1]; // Steam Blast
  }
  if (incomingSpell === 'lightning' && (surface === 'water' || surface === 'ice')) {
    return ELEMENTAL_COMBOS[2]; // Storm Conduit
  }
  if (
    (incomingSpell === 'cleave' || incomingSpell === 'stone' || incomingSpell === 'getsuga_tenshou') &&
    surface === 'ice'
  ) {
    return ELEMENTAL_COMBOS[4]; // Glacial Shatter
  }
  return null;
}

export function getInitialCooldowns(): Record<SpellId, number> {
  return {
    lightning: 0,
    fire: 0,
    ward: 0,
    stone: 0,
    cleave: 0,
    frost: 0,
    wind: 0,
    singularity: 0,
    rewind: 0,
    hollow_purple: 0,
    malevolent_shrine: 0,
    unlimited_void: 0,
    bajrang_gun: 0,
    jet_gatling: 0,
    kamehameha: 0,
    rasenshuriken: 0,
    getsuga_tenshou: 0,
    amaterasu: 0,
  };
}

export function getBossPhase(hp: number, maxHp: number): number {
  const ratio = maxHp > 0 ? hp / maxHp : 0;
  if (ratio > 0.66) return 1;
  if (ratio > 0.33) return 2;
  return 3;
}
