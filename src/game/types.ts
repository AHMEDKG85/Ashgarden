export type GameState = 'title' | 'playing' | 'paused' | 'gameover';
export type GameMode = 'sandbox' | 'duel' | 'boss';
export type CameraViewMode = 'shoulder' | 'close' | 'panoramic';
export type OutcomeType = 'none' | 'victory' | 'defeat';
export type SpellDeck = 'smallmagic' | 'elemental' | 'anime' | 'omnigod';

export type ElementalSpellId =
  | 'lightning'
  | 'fire'
  | 'ward'
  | 'stone'
  | 'cleave'
  | 'frost'
  | 'wind'
  | 'singularity'
  | 'rewind';

export type AnimeSpellId =
  | 'hollow_purple'
  | 'malevolent_shrine'
  | 'unlimited_void'
  | 'bajrang_gun'
  | 'jet_gatling'
  | 'kamehameha'
  | 'rasenshuriken'
  | 'getsuga_tenshou'
  | 'amaterasu';

export type SpellId = ElementalSpellId | AnimeSpellId;

export interface SpellDefinition {
  id: SpellId;
  deck: SpellDeck;
  slot: number; // 1-9 within its deck
  name: string;
  animeOrigin?: string;
  shortRole: string;
  chargeEffect: string;
  comboHint: string;
  color: string;
  glowColor: string;
  cooldown: number;
  maxChargeTime: number;
  isHoldStream?: boolean;
  isDefensive?: boolean;
  damage: number;
  radius: number;
  knockback: number;
}

export interface HudSnapshot {
  state: GameState;
  mode: GameMode;
  outcome: OutcomeType;
  deck: SpellDeck;
  activeSpell: SpellId;
  smallMagicRibbon: string[];
  activeSmallMagicIndex: number;
  smallMagicCooldown: number; // 0..1 fraction
  omnigodLoadout: string[];
  activeOmnigodIndex: number;
  omnigodCooldown: number; // 0..1 fraction
  cursorUnlocked: boolean;
  transformationPhase: number; // 1..5
  screenFlashColor: string;
  screenFlashSeq: number;
  timeStopActive: boolean;
  chargeRatio: number; // 0..1
  playerHp: number;
  playerMaxHp: number;
  enemyName: string;
  enemyHp: number;
  enemyMaxHp: number;
  enemyPhase: number;
  score: number;
  bestScore: number;
  comboCount: number;
  comboLabel: string;
  destroyedBlocks: number;
  totalBlocks: number;
  activeFires: number;
  frozenPatches: number;
  elapsedSeconds: number;
  damageTaken: number;
  cameraView: CameraViewMode;
  muted: boolean;
  showControlsHint: boolean;
  spellbookOpen: boolean;
  wardActive: boolean;
  rewindActive: boolean;
  domainActive: boolean;
  domainKind: 'shrine' | 'void' | null;
  domainIntroProgress: number; // 0..1
  monstersDefeated: number;
  monstersAlive: number;
  pointerLocked: boolean;
  cooldowns: Record<SpellId, number>; // 0..1 remaining fraction
  quickWallCooldown: number;
  explosionCooldown: number;
  lastSpellCast: string;
  playerPos: { x: number; y: number; z: number };
  fps: number;
}

export interface ElementalCombo {
  id: string;
  name: string;
  description: string;
  bonusScore: number;
  color: string;
}

export type SurfaceElement = 'none' | 'fire' | 'ice' | 'water' | 'steam';

export interface EndRunSummary {
  outcome: OutcomeType;
  mode: GameMode;
  score: number;
  bestScore: number;
  elapsedSeconds: number;
  damageTaken: number;
  destroyedBlocks: number;
  enemyHpRemaining: number;
  enemyMaxHp: number;
}
