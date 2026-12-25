import { AnimeUniverseId } from '../omnigod';

export type DossierCategoryTag =
  | 'هجومية'
  | 'دفاعية'
  | 'عقلية'
  | 'زمنية'
  | 'مكانية'
  | 'روحية'
  | 'جسدية'
  | 'تدمير الواقع'
  | 'تحكم بالعناصر'
  | 'إيقاف أو تغيير القوانين';

export interface AnimationStage {
  stage: 1 | 2 | 3 | 4 | 5;
  title: string;
  titleEn: string;
  description: string;
  isCanonical: boolean;
}

export interface ProductionBreakdown {
  characterAnimation: string;
  fx2D: string;
  fx3D: string;
  particles: string;
  energyTrails: string;
  lightingGlow: string;
  cameraMovement: string;
  motionBlur: string;
  impactFrames: string;
  screenShake: string;
  backgroundDistortion: string;
  soundDesign: string;
  colorGrading: string;
  canonNote: string;
}

export interface DamageAnalysis {
  damageType: string;
  nature: string;
  targetScope: string;
  destructiveTier: string;
  verifiedFeatNote: string;
  range: string;
  duration: string;
  timing: 'مباشر' | 'تدريجي' | 'مباشر وتدريجي' | 'تأثير شرطي';
  reversible: string;
  bypassesDefense: string;
  ineffectiveWhen: string;
}

export interface CombatUsage {
  activationStyle: string;
  fightingStyle: string;
  requiresIncantation: string;
  offense: string;
  defense: string;
  evasion: string;
  combos: string;
  famousScenes: string;
  amateurMistakes: string;
}

export interface ProsCons {
  pros: string[];
  cons: string[];
}

export interface BattleExample {
  scene: string;
  opponent: string;
  usage: string;
  outcome: string;
  result: 'نجحت' | 'فشلت' | 'نجحت جزئياً' | 'غير محسوم';
  why: string;
  sourceType: 'أنمي' | 'مانجا' | 'أنمي ومانجا' | 'لعبة (غير أساسي / Non-Canon)';
}

export interface AbilityRatings {
  offense: number;
  defense: number;
  speed: number;
  range: number;
  control: number;
  flexibility: number;
  difficulty: number;
  risk: number;
  rationale: string;
}

export interface FictionalUpgrade {
  newName: string;
  newNameAr: string;
  visualDesign: string;
  upgradedAnimation: string;
  strongerEffect: string;
  extraUses: string;
  defensiveUpgrade: string;
  offensiveUpgrade: string;
  newDrawbacks: string;
}

export interface CinematicShot {
  timeRange: string;
  shotTitle: string;
  camera: string;
  action: string;
  fx: string;
  audio: string;
}

export interface YouTubeRef {
  kind: 'مشهد الأنمي' | 'شرح التقنية' | 'تحليل القوة' | 'تحليل الأنيميشن' | 'أفضل معركة';
  label: string;
  url: string;
  sourceTag: 'أنمي' | 'مانجا ملونة' | 'لعبة' | 'تحليل / معجبين' | 'بحث YouTube موثوق';
}

export interface AbilityDossier {
  abilityId: string;
  universe: AnimeUniverseId;
  englishName: string;
  japaneseName: string;
  arabicName: string;
  animeTitle: string;
  character: string;
  tags: DossierCategoryTag[];
  tierInUniverse: string;
  activationConditions: string;
  knownLimits: string;
  canonSourceRef: string;
  animeMangaDiff: string;
  animationStages: AnimationStage[];
  production: ProductionBreakdown;
  damage: DamageAnalysis;
  usage: CombatUsage;
  prosCons: ProsCons;
  battles: BattleExample[];
  ratings: AbilityRatings;
  upgrade: FictionalUpgrade;
  suggestedFusionPartner: string;
  cinematicDurationSec: number;
  cinematicShots: CinematicShot[];
  references: YouTubeRef[];
  isHandcraftedCanon: boolean;
}

export interface VolumeMeta {
  volumeNumber: number;
  id: AnimeUniverseId | 'fusions' | 'scenes';
  titleAr: string;
  titleEn: string;
  accent: string;
  summary: string;
  comparisonAssumptions: string;
}

export interface FlagshipFusionEntry {
  id: string;
  newName: string;
  newNameAr: string;
  components: string[];
  accent: string;
  synergy: string;
  animation: string;
  offense: string;
  defense: string;
  weaknesses: string;
  isFlagship: boolean;
}

export interface CinematicSceneEntry {
  id: string;
  abilityId: string;
  titleAr: string;
  titleEn: string;
  universe: AnimeUniverseId;
  accent: string;
  durationSec: number;
  preActivation: string;
  musicAndSfx: string;
  finalShot: string;
  shots: CinematicShot[];
}
