// Exact 24-spell Small Magic grimoire catalog matching the user's screenshot (image_5efe6850.png)
// and gameplay video (WhatsApp_Video_2026-12-26_at_12.56.46_AM_2ab8ab0b.mp4).

export type SmallMagicSpellId =
  | 'fire'
  | 'frost'
  | 'wind'
  | 'growth'
  | 'explosion'
  | 'singularity'
  | 'tornado'
  | 'time'
  | 'cleave'
  | 'gather'
  | 'zenith'
  | 'doom'
  | 'shrine'
  | 'gaze'
  | 'zeus_spear'
  | 'constellation'
  | 'earth'
  | 'vermilion'
  | 'nadir'
  | 'blue'
  | 'chains'
  | 'red'
  | 'purple'
  | 'rift';

export type SketchKind =
  | 'vortex'
  | 'fire'
  | 'frost'
  | 'wind'
  | 'growth'
  | 'explosion'
  | 'singularity'
  | 'tornado'
  | 'time'
  | 'cleave'
  | 'gather'
  | 'zenith'
  | 'doom'
  | 'shrine'
  | 'gaze'
  | 'zeus'
  | 'constellation'
  | 'earth'
  | 'vermilion'
  | 'nadir'
  | 'chains'
  | 'red'
  | 'purple'
  | 'rift';

export interface SmallMagicSpellDef {
  id: SmallMagicSpellId;
  name: string;
  description: string;
  controls: string[];
  color: string;
  glowColor: string;
  ringColor: string;
  ribbonColor: string;
  cooldown: number;
  damage: number;
  radius: number;
  knockback: number;
  sketch: SketchKind;
  marginalia?: {
    text: string;
    color: string;
    pos: 'top' | 'bottom' | 'left' | 'right';
    rotate?: number;
  };
  starBadge?: boolean;
  /** Default slot 1..9 when shown on the ribbon hotbar (undefined = unequipped) */
  defaultRibbon?: number;
}

/**
 * Exact 4x6 grid order from the open Spellbook screenshot:
 * Row 1: Fire, Frost, Wind, Growth, Explosion, Singularity
 * Row 2: Tornado, Time, Cleave, Gather, Zenith, Doom
 * Row 3: Shrine, Gaze, Zeus's Spear, Constellation, Earth, Vermilion
 * Row 4: Nadir, Blue, Chains, Red, Purple, Rift
 */
export const SMALL_MAGIC_SPELLS: readonly SmallMagicSpellDef[] = [
  {
    id: 'fire',
    name: 'Fire',
    description: 'A bright orb of flame arcs forward, igniting grass, roofs, and timber.',
    controls: ['Hold to swell the ember.', 'Release to hurl a burning blast.'],
    color: '#fb923c',
    glowColor: '#fde047',
    ringColor: '#c89b3c',
    ribbonColor: '#c2410c',
    cooldown: 0.35,
    damage: 30,
    radius: 4.5,
    knockback: 14,
    sketch: 'fire',
  },
  {
    id: 'frost',
    name: 'Frost',
    description: 'Sweeping winter mist coats stone and water in glittering brittle ice.',
    controls: ['Hold to channel the cold stream.', 'Pair with Fire for steam blasts.'],
    color: '#38bdf8',
    glowColor: '#e0f2fe',
    ringColor: '#94a3b8',
    ribbonColor: '#0284c7',
    cooldown: 0.25,
    damage: 20,
    radius: 4.8,
    knockback: 7,
    sketch: 'frost',
  },
  {
    id: 'wind',
    name: 'Wind',
    description: 'A roaring cone of air hurls rubble, shingles, and rivals across the canal.',
    controls: ['Tap for a quick gale push.', 'Cast into Fire to raise a flame cyclone.'],
    color: '#6ee7b7',
    glowColor: '#ecfdf5',
    ringColor: '#b4a582',
    ribbonColor: '#0d9488',
    cooldown: 0.38,
    damage: 16,
    radius: 9.0,
    knockback: 26,
    sketch: 'wind',
  },
  {
    id: 'growth',
    name: 'Growth',
    description: 'Awakens wild roots and emerald vines beneath stone foundations.',
    controls: ['Cast at broken ground.', 'Restores nearby foliage & lifts rubble.'],
    color: '#4ade80',
    glowColor: '#dcfce7',
    ringColor: '#84a948',
    ribbonColor: '#15803d',
    cooldown: 0.85,
    damage: 22,
    radius: 7.5,
    knockback: 14,
    sketch: 'growth',
  },
  {
    id: 'explosion',
    name: 'Explosion',
    description: 'Stacked crimson and gold circles align above the target before a vast detonation.',
    controls: ['Aim at a house or bridge.', 'Three sky rings lock, then erupt.'],
    color: '#f97316',
    glowColor: '#fef08a',
    ringColor: '#b45309',
    ribbonColor: '#dc2626',
    cooldown: 1.5,
    damage: 95,
    radius: 13.5,
    knockback: 36,
    sketch: 'explosion',
    marginalia: { text: '!!', color: '#991b1b', pos: 'top', rotate: 12 },
  },
  {
    id: 'singularity',
    name: 'Singularity',
    description: 'A violet-ringed black hole drags houses, stone, and water straight up into orbit.',
    controls: ['Hold to widen its hunger.', 'Let go to scatter what it stole.'],
    color: '#a855f7',
    glowColor: '#f5d0fe',
    ringColor: '#7e22ce',
    ribbonColor: '#6d28d9',
    cooldown: 1.9,
    damage: 65,
    radius: 16.0,
    knockback: 26,
    sketch: 'singularity',
  },
  {
    id: 'tornado',
    name: 'Tornado',
    description: 'A towering funnel drops from a sky rune circle and tears canal houses skyward.',
    controls: ['Steers straight ahead.', 'Sweeps loose timber into a spiral.'],
    color: '#67e8f9',
    glowColor: '#f1f5f9',
    ringColor: '#64748b',
    ribbonColor: '#0e7490',
    cooldown: 1.65,
    damage: 58,
    radius: 14.0,
    knockback: 32,
    sketch: 'tornado',
    marginalia: { text: 'my favourite', color: '#1d4ed8', pos: 'top', rotate: -10 },
  },
  {
    id: 'time',
    name: 'Time',
    description: 'Rewinds shattered roofs, bridges, and burnt grass back to sunlit stillness.',
    controls: ['Tap to restore the whole town.', 'Also slows rushing rivals.'],
    color: '#fbbf24',
    glowColor: '#fef9c3',
    ringColor: '#a16207',
    ribbonColor: '#b45309',
    cooldown: 0.9,
    damage: 0,
    radius: 48,
    knockback: 0,
    sketch: 'time',
    marginalia: { text: 'again? again?', color: '#57534e', pos: 'top', rotate: -6 },
  },
  {
    id: 'cleave',
    name: 'Cleave',
    description: 'A razor crescent slashes cleanly through stone gables and wooden beams.',
    controls: ['Wide horizontal arc.', 'Splits bridges and walls on contact.'],
    color: '#c084fc',
    glowColor: '#fae8ff',
    ringColor: '#6b21a8',
    ribbonColor: '#581c87',
    cooldown: 0.45,
    damage: 44,
    radius: 9.0,
    knockback: 20,
    sketch: 'cleave',
    starBadge: true,
    defaultRibbon: 7,
  },
  {
    id: 'gather',
    name: 'Gather',
    description: 'Calls loose blocks and drifting debris together under a dark golden eclipse.',
    controls: ['Pulls scattered rubble inward.', 'Holds debris aloft for combos.'],
    color: '#eab308',
    glowColor: '#fef08a',
    ringColor: '#713f12',
    ribbonColor: '#854d0e',
    cooldown: 1.0,
    damage: 32,
    radius: 14.5,
    knockback: -18,
    sketch: 'gather',
    defaultRibbon: 8,
  },
  {
    id: 'zenith',
    name: 'Zenith',
    description: 'Raises a blazing miniature sun above the caster before dropping it like noon itself.',
    controls: ['Summon above your staff.', 'Watch the golden flash ignite the ground.'],
    color: '#f59e0b',
    glowColor: '#fff7ed',
    ringColor: '#d97706',
    ribbonColor: '#d97706',
    cooldown: 2.2,
    damage: 112,
    radius: 16.5,
    knockback: 42,
    sketch: 'zenith',
    defaultRibbon: 9,
  },
  {
    id: 'doom',
    name: 'Doom',
    description: 'Turns the sky crimson-black beneath a spiked eclipse that devours everything.',
    controls: ['Do not cast near the tavern.', 'Seriously—do not.'],
    color: '#ef4444',
    glowColor: '#1f0709',
    ringColor: '#991b1b',
    ribbonColor: '#450a0a',
    cooldown: 2.8,
    damage: 128,
    radius: 20.0,
    knockback: 46,
    sketch: 'doom',
    marginalia: { text: 'do not.', color: '#991b1b', pos: 'top', rotate: 4 },
    defaultRibbon: 4,
  },
  {
    id: 'shrine',
    name: 'Shrine',
    description: 'Drops a blood-crimson dome filled with thousands of crisscrossing slashes.',
    controls: ['Opens a red rune floor.', 'Shatters outward into crimson shards.'],
    color: '#dc2626',
    glowColor: '#fecaca',
    ringColor: '#7f1d1d',
    ribbonColor: '#991b1b',
    cooldown: 2.4,
    damage: 98,
    radius: 19.0,
    knockback: 26,
    sketch: 'shrine',
    defaultRibbon: 3,
  },
  {
    id: 'gaze',
    name: 'Gaze',
    description: 'Two vast burning eyes open across the sky and rain glowing rings down below.',
    controls: ['Paints a scarlet target ring.', 'Scorches everything caught in its sight.'],
    color: '#fb923c',
    glowColor: '#fda4af',
    ringColor: '#9a3412',
    ribbonColor: '#ea580c',
    cooldown: 1.8,
    damage: 74,
    radius: 12.5,
    knockback: 18,
    sketch: 'gaze',
  },
  {
    id: 'zeus_spear',
    name: "Zeus's Spear",
    description: 'Darkens the noon sky and hurls a branching sky-spear of blinding storm lightning.',
    controls: ['Aim at bridge or rooftops.', 'Triggers electric ground runes.'],
    color: '#38bdf8',
    glowColor: '#f0f9ff',
    ringColor: '#0369a1',
    ribbonColor: '#0369a1',
    cooldown: 1.15,
    damage: 78,
    radius: 11.5,
    knockback: 26,
    sketch: 'zeus',
    defaultRibbon: 2,
  },
  {
    id: 'constellation',
    name: 'Constellation',
    description: 'Unfolds a spiral of pale rune circles that fire synchronized beams of starlight.',
    controls: ['Tap to summon a rapid volley.', 'Sweeps across the canal banks.'],
    color: '#c4b5fd',
    glowColor: '#ffffff',
    ringColor: '#4c1d95',
    ribbonColor: '#4338ca',
    cooldown: 1.25,
    damage: 62,
    radius: 8.5,
    knockback: 20,
    sketch: 'constellation',
  },
  {
    id: 'earth',
    name: 'Earth',
    description: 'Heaves carved limestone slabs and earthen pillars straight out of the meadow.',
    controls: ['Raises protective cover.', 'Or hurls shattered masonry ahead.'],
    color: '#b48a57',
    glowColor: '#efe2c7',
    ringColor: '#78350f',
    ribbonColor: '#78350f',
    cooldown: 0.65,
    damage: 42,
    radius: 6.0,
    knockback: 22,
    sketch: 'earth',
  },
  {
    id: 'vermilion',
    name: 'Vermilion',
    description: 'Twin searing scarlet meteors streak across the horizon with bright ember tails.',
    controls: ['Fast sweeping barrage.', 'Ignites rooftops on impact.'],
    color: '#f87171',
    glowColor: '#fef08a',
    ringColor: '#991b1b',
    ribbonColor: '#b91c1c',
    cooldown: 0.72,
    damage: 54,
    radius: 7.5,
    knockback: 24,
    sketch: 'vermilion',
  },
  {
    id: 'nadir',
    name: 'Nadir',
    description: 'Lifts the caster high above the rooftops inside a blue rune ring, then dives to earth.',
    controls: ['Launches skyward in cyan light.', 'Slams down as a fiery blue crater.'],
    color: '#60a5fa',
    glowColor: '#e0f2fe',
    ringColor: '#1d4ed8',
    ribbonColor: '#1e40af',
    cooldown: 2.1,
    damage: 105,
    radius: 15.0,
    knockback: 40,
    sketch: 'nadir',
  },
  {
    id: 'blue',
    name: 'Blue',
    description: 'A blue orb goes where you look, and what it passes goes into it.',
    controls: ['Hold, and lead it.', 'Let go to burst it.'],
    color: '#3b82f6',
    glowColor: '#bae6fd',
    ringColor: '#1d4ed8',
    ribbonColor: '#2563eb',
    cooldown: 1.4,
    damage: 70,
    radius: 14.0,
    knockback: 28,
    sketch: 'vortex',
    defaultRibbon: 6,
  },
  {
    id: 'chains',
    name: 'Chains',
    description: 'Golden sigil chains lash outward, binding rivals and snapping timber crates.',
    controls: ['Locks nearby foes in place.', 'Pulses gold sparks on hit.'],
    color: '#facc15',
    glowColor: '#fef9c3',
    ringColor: '#a16207',
    ribbonColor: '#ca8a04',
    cooldown: 0.9,
    damage: 38,
    radius: 8.5,
    knockback: 12,
    sketch: 'chains',
  },
  {
    id: 'red',
    name: 'Red',
    description: 'A focused crimson repulsion sphere detonates outward in one sudden shove.',
    controls: ['Tap gently for a clean burst.', 'Blasts whole facades off their foundations.'],
    color: '#ef4444',
    glowColor: '#fee2e2',
    ringColor: '#991b1b',
    ribbonColor: '#dc2626',
    cooldown: 0.65,
    damage: 58,
    radius: 8.5,
    knockback: 38,
    sketch: 'red',
    marginalia: { text: 'gently!', color: '#991b1b', pos: 'top', rotate: -8 },
  },
  {
    id: 'purple',
    name: 'Purple',
    description: 'Red and Blue collide in crackling lightning before erasing everything in their line.',
    controls: ['Stand clear before release.', 'Leaves violet lightning in the crater.'],
    color: '#a855f7',
    glowColor: '#f3e8ff',
    ringColor: '#6b21a8',
    ribbonColor: '#7e22ce',
    cooldown: 1.75,
    damage: 118,
    radius: 14.5,
    knockback: 44,
    sketch: 'purple',
    marginalia: { text: 'stand clear!', color: '#991b1b', pos: 'top', rotate: -5 },
    defaultRibbon: 1,
  },
  {
    id: 'rift',
    name: 'Rift',
    description: 'Splits the earth straight open into a starry chasm with lightning-split stone walls.',
    controls: ['Hold with both hands.', 'Houses & river plunge into the void.'],
    color: '#2dd4bf',
    glowColor: '#e0f2fe',
    ringColor: '#0f766e',
    ribbonColor: '#0f766e',
    cooldown: 2.3,
    damage: 110,
    radius: 16.0,
    knockback: 32,
    sketch: 'rift',
    marginalia: { text: 'both hands!', color: '#991b1b', pos: 'top', rotate: 6 },
    defaultRibbon: 5,
  },
] as const;

export const SMALL_MAGIC_MAP: Record<SmallMagicSpellId, SmallMagicSpellDef> =
  SMALL_MAGIC_SPELLS.reduce(
    (acc, sp) => {
      acc[sp.id] = sp;
      return acc;
    },
    {} as Record<SmallMagicSpellId, SmallMagicSpellDef>,
  );

/** Default 9 ribbon slots matching the video's bottom hotbar: Purple, Zeus's Spear, Shrine, Doom, Rift, Blue, Cleave, Gather, Zenith */
export const DEFAULT_SMALL_MAGIC_RIBBON: SmallMagicSpellId[] = [
  'purple',
  'zeus_spear',
  'shrine',
  'doom',
  'rift',
  'blue',
  'cleave',
  'gather',
  'zenith',
];
