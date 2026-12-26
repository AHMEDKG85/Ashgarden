import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { SoundEngine } from './audio';
import {
  BossRig,
  MonsterRig,
  UnlimitedVoidRig,
  WizardRig,
  createBajrangFist,
  createBroadleafTree,
  createCursedMonster,
  createHyperionRig,
  createPineTree,
  createShrineMonument,
  createUnlimitedVoidDomain,
  createWizardRig,
} from './models';
import {
  SPELLS,
  SPELL_MAP,
  computeSpellImpact,
  getBossPhase,
  getChargeRatio,
  getDeckSpells,
  getInitialCooldowns,
  resolveElementalCombo,
} from './spells';
import {
  PLAYABLE_RADIUS,
  POND_CENTER,
  POND_RADIUS,
  STONE_CIRCLE_CENTER,
  WATER_LEVEL,
  WORLD_RADIUS,
  clampToPlayableArea,
  getGroundHeight,
  getPathCenterX,
  getPathFactor,
  getPondFactor,
} from './terrain';
import {
  createBarkTexture,
  createContactShadowTexture,
  createGrassBumpTexture,
  createObsidianEmberTexture,
  createSkyGradientTexture,
  createSoftGlowTexture,
  createStoneTexture,
  createWoodCrateTexture,
} from './textures';
import {
  AnimeUniverseId,
  TRANSFORMATION_PHASES,
  UNIVERSES,
} from '../data/omnigod';
import {
  DEFAULT_OMNIGOD_LOADOUT,
  getOmnigodAbilityById,
  getOmnigodAbilityCooldown,
  getOmnigodEffectKind,
  getOmnigodPhaseMultiplier,
  getUniverseLoadout,
} from './omnigodCombat';
import {
  CANAL_BRIDGE_X,
  buildCanalRiver,
  buildCanalTownDestructibles,
  buildSunlitClouds,
  getRiverCenterZ,
} from './canalTown';
import {
  DEFAULT_SMALL_MAGIC_RIBBON,
  SMALL_MAGIC_MAP,
  SmallMagicSpellId,
} from './smallMagicSpells';
import {
  createDoomEclipse,
  createExplosionMushroom,
  createGazeSkyEyes,
  createMagicCircleMesh,
  createVoidRiftChasm,
  createZenithSunOrb,
} from './smallMagicVfx';
import {
  CameraViewMode,
  EndRunSummary,
  GameMode,
  GameState,
  HudSnapshot,
  OutcomeType,
  SpellDeck,
  SpellId,
  SurfaceElement,
} from './types';

interface DestructibleBlock {
  id: number;
  mesh: THREE.Mesh;
  homePos: THREE.Vector3;
  homeQuat: THREE.Quaternion;
  homeScale: THREE.Vector3;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  angVel: THREE.Vector3;
  radius: number;
  intact: boolean;
  frozen: boolean;
  scorched: boolean;
  temporary?: boolean;
  life?: number;
  baseColor: THREE.Color;
}

interface Projectile {
  mesh: THREE.Object3D;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  radius: number;
  spellId: SpellId | 'boss_ember' | 'boss_meteor';
  chargeRatio: number;
  fromPlayer: boolean;
  life: number;
  maxLife: number;
  damage: number;
  knockback: number;
  piercing?: boolean;
  spinSpeed?: number;
  hitEnemy?: boolean;
}

interface ActiveBlackHole {
  group: THREE.Group;
  core: THREE.Mesh;
  ring: THREE.Mesh;
  pos: THREE.Vector3;
  life: number;
  maxLife: number;
  radius: number;
  chargeRatio: number;
  fromPlayer: boolean;
  supernovaBoost: boolean;
}

interface ActiveTornado {
  group: THREE.Group;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  life: number;
  radius: number;
}

interface GroundPatch {
  mesh: THREE.Mesh;
  pos: THREE.Vector3;
  radius: number;
  kind: 'fire' | 'ice' | 'amaterasu';
  life: number;
  maxLife: number;
}

interface GiantFistDrop {
  group: THREE.Group;
  targetPos: THREE.Vector3;
  y: number;
  velY: number;
  telegraph: THREE.Mesh;
  impacted: boolean;
  life: number;
}

interface EnergyBeam {
  group: THREE.Group;
  rings: THREE.Mesh[];
  dir: THREE.Vector3;
  origin: THREE.Vector3;
  life: number;
  maxLife: number;
  dmgAccum: number;
}

interface ActiveMonster {
  id: number;
  rig: MonsterRig;
  pos: THREE.Vector3;
  homePos: THREE.Vector3;
  vel: THREE.Vector3;
  hp: number;
  maxHp: number;
  radius: number;
  walkPhase: number;
  hitFlash: number;
  attackTimer: number;
  wanderAngle: number;
  wanderTimer: number;
  alive: boolean;
  deathTimer: number;
}

interface ShatterShard {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  angVel: THREE.Vector3;
  life: number;
  maxLife: number;
}

interface LightningBolt {
  line: THREE.Line;
  life: number;
}

interface ShockwaveRing {
  mesh: THREE.Mesh;
  pos: THREE.Vector3;
  life: number;
  maxLife: number;
  maxRadius: number;
  fromBoss?: boolean;
  damage?: number;
  hitPlayer?: boolean;
}

interface TelegraphRing {
  mesh: THREE.Mesh;
  pos: THREE.Vector3;
  life: number;
  maxLife: number;
  radius: number;
  kind: 'meteor' | 'slam' | 'beam';
}

interface Particle {
  active: boolean;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  color: THREE.Color;
  life: number;
  maxLife: number;
  size: number;
  gravity: number;
}

const PARTICLE_POOL_SIZE = 320;
const BEST_SCORE_STORAGE_KEY = 'small_magic_best_score_v1';

// Module-level scratch objects to prevent per-frame GC allocation
const _vec3A = new THREE.Vector3();
const _vec3B = new THREE.Vector3();
const _vec3C = new THREE.Vector3();
const _vec3D = new THREE.Vector3();
const _quat = new THREE.Quaternion();
const _mat4 = new THREE.Matrix4();
const _scaleVec = new THREE.Vector3();
const _euler = new THREE.Euler();
const _color = new THREE.Color();
const _camForward = new THREE.Vector3();
const _camRight = new THREE.Vector3();
const _worldUp = new THREE.Vector3(0, 1, 0);

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export interface EngineCallbacks {
  onHudUpdate: (snapshot: HudSnapshot) => void;
  onRunEnd: (summary: EndRunSummary) => void;
}

export class SmallMagicEngine {
  private container: HTMLElement;
  private callbacks: EngineCallbacks;
  private sound = new SoundEngine();

  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private isSoftwareGl = false;

  private frameId = 0;
  private disposed = false;
  private lastTime = 0;
  private elapsed = 0;
  private hudEmitAccum = 0;
  private fpsSamples = 60;

  // Game state machine
  private state: GameState = 'title';
  private mode: GameMode = 'sandbox';
  private outcome: OutcomeType = 'none';
  private cameraView: CameraViewMode = 'shoulder';
  private showControlsHint = true;
  private spellbookOpen = false;

  // World references
  private waterMesh!: THREE.Mesh;
  private waterFrozen = false;
  private waterFreezeTimer = 0;
  private pollenPoints!: THREE.Points;
  private cloudGroup!: THREE.Group;
  private grassMesh!: THREE.InstancedMesh;
  private grassBaseMatrices: THREE.Matrix4[] = [];
  private grassCount = 0;
  private contactShadowTex!: THREE.CanvasTexture;
  private glowTex!: THREE.CanvasTexture;
  private stoneMat!: THREE.MeshStandardMaterial;
  private crateMat!: THREE.MeshStandardMaterial;
  private woodMat!: THREE.MeshStandardMaterial;

  // Player & rigs
  private playerRig!: WizardRig;
  private rivalRig!: WizardRig;
  private bossRig!: BossRig;

  private playerPos = new THREE.Vector3(5.4, 0, 14.5);
  private playerVel = new THREE.Vector3();
  private playerYaw = Math.PI - 0.3; // Facing up the path toward the stone circle
  private playerPitch = 0.08;
  private playerOnGround = true;
  private jumpsRemaining = 2;
  private coyoteTimer = 0;
  private dashTimer = 0;
  private dashCooldown = 0;
  private playerHp = 100;
  private playerMaxHp = 100;
  private damageTaken = 0;
  private walkCycle = 0;
  private hitstopTimer = 0;
  private trauma = 0;
  private hitFlashTimer = 0;

  // Aiming & Spell state
  private deck: SpellDeck = 'smallmagic';
  private activeSpell: SpellId = 'fire';
  private smallMagicRibbon: SmallMagicSpellId[] = [...DEFAULT_SMALL_MAGIC_RIBBON];
  private activeSmallMagicIndex = 0;
  private smallMagicCooldown = 0;
  private smallMagicMaxCooldown = 1;
  private canalRiverTex: THREE.CanvasTexture | null = null;
  private activeMagicFx: Array<{
    obj: THREE.Object3D;
    life: number;
    maxLife: number;
    spinY?: number;
    spinZ?: number;
    riseSpeed?: number;
    growRate?: number;
    fade?: boolean;
  }> = [];
  private skyMoodOverlay!: THREE.Mesh;
  private skyMoodColor = new THREE.Color(0x000000);
  private skyMoodTimer = 0;
  private skyMoodStrength = 0;
  private nadirDiveTimer = 0;
  private nadirDiveTarget = new THREE.Vector3();
  private omnigodLoadout: string[] = [...DEFAULT_OMNIGOD_LOADOUT];
  private activeOmnigodIndex = 0;
  private omnigodCooldown = 0;
  private omnigodMaxCooldown = 1;
  private cursorUnlocked = false;
  private transformationPhase = 1;
  private transformGroup!: THREE.Group;
  private transformRings: THREE.Mesh[] = [];
  private transformPillar!: THREE.Mesh;
  private transformBurstTimer = 0;
  private screenFlashColor = '#fde68a';
  private screenFlashSeq = 0;
  private timeStopTimer = 0;
  private playerStaffKick = 0;
  private isCharging = false;
  private chargeSeconds = 0;
  private chargeOrb!: THREE.Mesh;
  private castAuraMesh!: THREE.Mesh;
  private castAuraTimer = 0;
  private runeRingGroup!: THREE.Group;
  private wardActive = false;
  private rewindActive = false;
  private rewindTimer = 0;
  private cooldowns: Record<SpellId, number> = getInitialCooldowns();
  private quickWallCooldown = 0;
  private explosionCooldown = 0;
  private lastSpellCast = '';

  // Anime domain & combo timers
  private domainActive = false;
  private domainKind: 'shrine' | 'void' | null = null;
  private domainTimer = 0;
  private domainIntroTimer = 0;
  private readonly domainIntroDuration = 0.52;
  private domainGroup: THREE.Group | null = null;
  private voidRig: UnlimitedVoidRig | null = null;
  private shrineTargetY = 0;
  private baseFov = 60;
  private fovKick = 0;
  private shrineSlashAccum = 0;
  private shrineFugaTriggered = false;
  private shrineFugaPillar: THREE.Group | null = null;
  private domainTickAccum = 0;
  private enemyStunTimer = 0;
  private gatlingQueue = 0;
  private gatlingTimer = 0;
  private giantFists: GiantFistDrop[] = [];
  private beams: EnergyBeam[] = [];
  private savedFogColor = new THREE.Color(0x9fb8e2);
  private savedFogDensity = 0.0085;
  private savedBackground: THREE.Color | THREE.Texture | null = null;

  // Destructible cursed monsters & shattering rubble shards
  private monsters: ActiveMonster[] = [];
  private monstersDefeated = 0;
  private monsterRespawnTimer = 0;
  private monsterIdCounter = 1;
  private shatterShards: ShatterShard[] = [];

  // Score & combos
  private score = 0;
  private bestScore = 0;
  private comboCount = 0;
  private comboLabel = '';
  private comboDisplayTimer = 0;
  private runElapsed = 0;

  // Enemy AI (Rival Duelist / Hyperion Boss)
  private enemyPos = new THREE.Vector3(-1.5, 0, -14);
  private enemyVel = new THREE.Vector3();
  private enemyHp = 140;
  private enemyMaxHp = 140;
  private enemyName = 'Erebus';
  private enemyPhase = 1;
  private enemyActionTimer = 1.6;
  private enemyWindupTimer = 0;
  private enemyWindupAction = '';
  private enemySlowTimer = 0;
  private enemyWardTimer = 0;
  private enemyStrafeDir = 1;
  private enemyHitFlash = 0;
  private beamLine: THREE.Mesh | null = null;
  private beamTimer = 0;

  // Entities
  private blocks: DestructibleBlock[] = [];
  private nextBlockId = 1;
  private projectiles: Projectile[] = [];
  private blackHoles: ActiveBlackHole[] = [];
  private tornadoes: ActiveTornado[] = [];
  private groundPatches: GroundPatch[] = [];
  private lightningBolts: LightningBolt[] = [];
  private shockwaves: ShockwaveRing[] = [];
  private telegraphs: TelegraphRing[] = [];

  // Zero-GC Particle Pool
  private particles: Particle[] = [];
  private particleMesh!: THREE.InstancedMesh;
  private particleCursor = 0;

  // Input state
  private keys = new Set<string>();
  private mouseLeftDown = false;
  private mouseRightDown = false;
  private pointerLocked = false;
  private mouseDragging = false;
  private lastMouseX = 0;
  private lastMouseY = 0;
  private freeMouseInit = false;
  private lastFreeMouseX = 0;
  private lastFreeMouseY = 0;
  private raycaster = new THREE.Raycaster();
  private pointerNDC = new THREE.Vector2(0, 0);
  private resizeObserver: ResizeObserver | null = null;
  private terrainMesh!: THREE.Mesh;

  // Camera smoothing
  private camCurrentPos = new THREE.Vector3(0.4, 3.0, 22.8);
  private camCurrentLook = new THREE.Vector3(1.5, 2.2, -16.0);

  constructor(container: HTMLElement, callbacks: EngineCallbacks) {
    this.container = container;
    this.callbacks = callbacks;
    this.isSoftwareGl = detectSoftwareWebGL();
    try {
      const saved = window.localStorage.getItem(BEST_SCORE_STORAGE_KEY);
      if (saved) this.bestScore = Math.max(0, parseInt(saved, 10) || 0);
    } catch {
      this.bestScore = 0;
    }

    this.initRenderer();
    this.initScene();
    this.initWorld();
    this.initCharacters();
    this.initParticlePool();
    this.initBindings();
    this.resetWorldObjects();
    this.positionActorsForTitle();
    this.syncBodyState();
    this.emitHud();

    this.lastTime = performance.now();
    this.startLoop();
  }

  private initRenderer(): void {
    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.94;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    this.renderer.setSize(width, height);
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.setAttribute('data-testid', 'game-canvas');
    this.renderer.domElement.tabIndex = 0;
    this.container.appendChild(this.renderer.domElement);

    this.renderer.domElement.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
    });
  }

  private initScene(): void {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x5fa2eb);
    this.scene.fog = new THREE.FogExp2(0x9ec8f0, 0.0052);

    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(56, width / height, 0.15, 380);

    // Subtle studio IBL for crisp golden trims & sunlit windows
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.42;
    pmrem.dispose();

    // Bright sunny daylight rig matched to the Small Magic canal town gameplay video
    const hemi = new THREE.HemisphereLight(0xc2e2ff, 0x45802d, 0.88);
    this.scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfff4d4, 2.55);
    sun.position.set(38, 48, 28);
    sun.castShadow = !this.isSoftwareGl;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.near = 5;
    sun.shadow.camera.far = 145;
    const d = 52;
    sun.shadow.camera.left = -d;
    sun.shadow.camera.right = d;
    sun.shadow.camera.top = d;
    sun.shadow.camera.bottom = -d;
    sun.shadow.bias = -0.0005;
    sun.shadow.normalBias = 0.025;
    this.scene.add(sun);

    const rim = new THREE.DirectionalLight(0x8ec5ff, 0.55);
    rim.position.set(-36, 22, -40);
    this.scene.add(rim);

    // Vivid sunlit cerulean sky dome
    const skyTex = createSkyGradientTexture();
    const skyDome = new THREE.Mesh(
      new THREE.SphereGeometry(240, 28, 18),
      new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false }),
    );
    this.scene.add(skyDome);

    // Dramatic sky mood tint dome used by Purple, Zeus's Spear, Shrine, Blue, Doom & Gaze
    this.skyMoodOverlay = new THREE.Mesh(
      new THREE.SphereGeometry(180, 24, 16),
      new THREE.MeshBasicMaterial({
        color: 0x090414,
        transparent: true,
        opacity: 0,
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
      }),
    );
    this.scene.add(this.skyMoodOverlay);

    // Puffy white sunlit 3D cumulus clouds drifting peacefully across the cerulean sky
    this.cloudGroup = buildSunlitClouds();
    this.scene.add(this.cloudGroup);
  }

  private initWorld(): void {
    const aniso = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
    const stoneTex = createStoneTexture(aniso);
    const grassBump = createGrassBumpTexture(aniso);
    const barkTex = createBarkTexture(aniso);
    const crateTex = createWoodCrateTexture(aniso);
    this.contactShadowTex = createContactShadowTexture();
    this.glowTex = createSoftGlowTexture();

    this.stoneMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: stoneTex.map,
      bumpMap: stoneTex.bumpMap,
      bumpScale: 0.18,
      roughness: 0.85,
      metalness: 0.05,
    });
    this.crateMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: crateTex,
      roughness: 0.78,
      metalness: 0.04,
    });
    this.woodMat = new THREE.MeshStandardMaterial({
      color: 0x7d5736,
      map: barkTex,
      roughness: 0.84,
      metalness: 0.04,
    });

    // 1. Vertex-colored painted meadow terrain
    const segs = 84;
    const terrainGeo = new THREE.PlaneGeometry(WORLD_RADIUS * 2.5, WORLD_RADIUS * 2.5, segs, segs);
    terrainGeo.rotateX(-Math.PI / 2);
    const posAttr = terrainGeo.attributes.position as THREE.BufferAttribute;
    const colors = new Float32Array(posAttr.count * 3);

    const grassRich = new THREE.Color(0x3a9227);
    const grassLight = new THREE.Color(0x6ec034);
    const grassDeep = new THREE.Color(0x286e22);
    const pathTan = new THREE.Color(0xc29354);
    const pathEdge = new THREE.Color(0x9a7541);
    const pondBed = new THREE.Color(0x366478);
    const ridgeGreen = new THREE.Color(0x417a46);

    for (let i = 0; i < posAttr.count; i++) {
      const x = posAttr.getX(i);
      const z = posAttr.getZ(i);
      const y = getGroundHeight(x, z);
      posAttr.setY(i, y);

      const n = 0.5 + 0.5 * Math.sin(x * 0.09 + z * 0.07) * Math.cos(x * 0.05 - z * 0.1);
      _color.copy(grassRich).lerp(grassLight, n * 0.82);
      if (y > 2.2) {
        _color.lerp(grassDeep, Math.min(0.45, (y - 2.2) * 0.12));
      }

      // Blend warm winding dirt path
      const pf = getPathFactor(x, z);
      if (pf > 0.02) {
        const edgeMix = Math.min(1, pf * 1.6);
        _color.lerp(pf > 0.45 ? pathTan : pathEdge, edgeMix);
      }

      // Pond shore/bed
      const pond = getPondFactor(x, z);
      if (pond > 0.02) {
        _color.lerp(pondBed, Math.min(1, pond * 1.4));
      }

      // Outer misty green hills
      const r = Math.hypot(x, z);
      if (r > PLAYABLE_RADIUS - 6) {
        const t = Math.min(1, (r - (PLAYABLE_RADIUS - 6)) / 24);
        _color.lerp(ridgeGreen, t * 0.72);
      }

      colors[i * 3] = _color.r;
      colors[i * 3 + 1] = _color.g;
      colors[i * 3 + 2] = _color.b;
    }

    terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    terrainGeo.computeVertexNormals();

    this.terrainMesh = new THREE.Mesh(
      terrainGeo,
      new THREE.MeshStandardMaterial({
        vertexColors: true,
        bumpMap: grassBump,
        bumpScale: 0.08,
        roughness: 0.92,
        metalness: 0.0,
      }),
    );
    this.terrainMesh.receiveShadow = true;
    this.scene.add(this.terrainMesh);

    // 2. Meadow Pond + Sparkling Turquoise Canal River across the town!
    this.waterMesh = new THREE.Mesh(
      new THREE.CircleGeometry(POND_RADIUS * 0.96, 32),
      new THREE.MeshStandardMaterial({
        color: 0x2fb3e8,
        roughness: 0.14,
        metalness: 0.28,
        transparent: true,
        opacity: 0.88,
      }),
    );
    this.waterMesh.rotation.x = -Math.PI / 2;
    this.waterMesh.scale.set(1, 0.9, 1);
    this.waterMesh.position.set(POND_CENTER.x, WATER_LEVEL, POND_CENTER.z);
    this.scene.add(this.waterMesh);

    const canal = buildCanalRiver(aniso);
    this.canalRiverTex = canal.texture;
    this.scene.add(canal.group);

    // 3. Distant iconic snow-capped mountain peak & flanking ridges (matches Small Magic title vista!)
    const mountainGroup = new THREE.Group();
    const mountMat = new THREE.MeshStandardMaterial({
      color: 0x9aaad4,
      roughness: 0.95,
      metalness: 0.0,
    });
    const snowMat = new THREE.MeshStandardMaterial({
      color: 0xdce2f2,
      roughness: 0.88,
      metalness: 0.02,
    });

    const mainPeak = new THREE.Mesh(new THREE.ConeGeometry(44, 58, 7), mountMat);
    mainPeak.position.set(18, 22, -135);
    mainPeak.rotation.y = 0.4;
    mountainGroup.add(mainPeak);

    const snowCap = new THREE.Mesh(new THREE.ConeGeometry(21, 28, 7), snowMat);
    snowCap.position.set(18, 38, -135);
    snowCap.rotation.y = 0.4;
    mountainGroup.add(snowCap);

    const ridgeConfigs = [
      { x: -68, y: 12, z: -125, r: 42, h: 36 },
      { x: 96, y: 15, z: -115, r: 48, h: 42 },
      { x: -120, y: 10, z: -50, r: 38, h: 30 },
      { x: 125, y: 8, z: -40, r: 36, h: 28 },
      { x: -18, y: 9, z: -148, r: 34, h: 28 },
    ];
    ridgeConfigs.forEach((rc) => {
      const m = new THREE.Mesh(new THREE.ConeGeometry(rc.r, rc.h, 6), mountMat);
      m.position.set(rc.x, rc.y, rc.z);
      mountainGroup.add(m);
    });
    this.scene.add(mountainGroup);

    // 4. Instanced Lush Slender Grass Blades (dense vibrant painted emerald/chartreuse meadow!)
    const bladeGeo = new THREE.PlaneGeometry(0.11, 0.68, 1, 2);
    bladeGeo.translate(0, 0.34, 0);
    // Taper blade tip smoothly & add gentle arc
    const bPos = bladeGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < bPos.count; i++) {
      const y = bPos.getY(i);
      if (y > 0.5) {
        bPos.setX(i, 0);
        bPos.setZ(i, 0.08);
      } else if (y > 0.25) {
        bPos.setX(i, bPos.getX(i) * 0.68);
        bPos.setZ(i, 0.03);
      }
    }
    bladeGeo.computeVertexNormals();

    const bladeMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.88,
      metalness: 0.0,
      side: THREE.DoubleSide,
    });
    const maxGrass = 4200;
    this.grassMesh = new THREE.InstancedMesh(bladeGeo, bladeMat, maxGrass);
    this.grassMesh.frustumCulled = false;

    const grassPalette = [0x1c751e, 0x2c9122, 0x45b027, 0x67c42d, 0x246b22, 0x80d134];
    let gi = 0;
    let seed = 1337;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < 6200 && gi < maxGrass; i++) {
      const fgFocus = rand() < 0.68;
      const spread = fgFocus ? 22 : PLAYABLE_RADIUS - 2;
      const x = (rand() * 2 - 1) * spread;
      const z = fgFocus ? -2 + rand() * 24 : (rand() * 2 - 1) * spread;
      if (Math.hypot(x, z) > PLAYABLE_RADIUS - 2) continue;
      if (getPathFactor(x, z) > 0.34) continue;
      if (getPondFactor(x, z) > 0.08) continue;

      const y = getGroundHeight(x, z);
      const s = 0.65 + rand() * 1.1;
      _euler.set((rand() - 0.5) * 0.42, rand() * Math.PI * 2, (rand() - 0.5) * 0.38);
      _quat.setFromEuler(_euler);
      _vec3A.set(x, y - 0.06, z);
      _scaleVec.set(s * 0.9, s * (0.72 + rand() * 0.65), s);
      _mat4.compose(_vec3A, _quat, _scaleVec);
      this.grassMesh.setMatrixAt(gi, _mat4);
      this.grassBaseMatrices.push(_mat4.clone());
      _color.setHex(grassPalette[Math.floor(rand() * grassPalette.length)]);
      this.grassMesh.setColorAt(gi, _color);
      gi++;
    }
    this.grassCount = gi;
    this.grassMesh.count = gi;
    this.grassMesh.instanceMatrix.needsUpdate = true;
    if (this.grassMesh.instanceColor) this.grassMesh.instanceColor.needsUpdate = true;
    this.scene.add(this.grassMesh);

    // 5. Instanced Dainty Wildflower Blossoms (blue cornflowers, white daisies, pink/lavender blossoms!)
    const flowerGeo = new THREE.CylinderGeometry(0.11, 0.04, 0.045, 5);
    const flowerMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.72,
      metalness: 0.0,
    });
    const maxFlowers = 1400;
    const flowerMesh = new THREE.InstancedMesh(flowerGeo, flowerMat, maxFlowers);
    const flowerColors = [
      0x2662f0, // deep cornflower blue (iconic left foreground carpet in Small Magic!)
      0x3b82f6,
      0x4f90ff,
      0xf4f6fa, // crisp white daisies
      0xe060c4, // pink/magenta wildflower patch
      0x9d6cf2, // lavender-violet patch
      0xe8483c, // warm red poppy accent
    ];
    let fi = 0;
    for (let i = 0; i < 2400 && fi < maxFlowers; i++) {
      const fg = rand() < 0.72;
      const x = fg ? (rand() * 2 - 1) * 18 - 2 : (rand() * 2 - 1) * 34;
      const z = fg ? 2 + rand() * 20 : (rand() * 2 - 1) * 30;
      if (getPathFactor(x, z) > 0.24) continue;
      if (getPondFactor(x, z) > 0.04) continue;
      const y = getGroundHeight(x, z);
      const s = 0.65 + rand() * 0.75;
      _vec3A.set(x, y + 0.28 + rand() * 0.24, z);
      _euler.set((rand() - 0.5) * 0.55, rand() * Math.PI * 2, (rand() - 0.5) * 0.55);
      _quat.setFromEuler(_euler);
      _scaleVec.set(s, s, s);
      _mat4.compose(_vec3A, _quat, _scaleVec);
      flowerMesh.setMatrixAt(fi, _mat4);

      let hex: number;
      if (x < 0.5 && z > 8 && z < 22 && rand() < 0.8) {
        hex = rand() < 0.76 ? flowerColors[0] : flowerColors[3]; // vibrant blue cornflowers + daisies
      } else if (x < -1.5 && z <= 8 && z > -8 && rand() < 0.62) {
        hex = rand() < 0.58 ? flowerColors[5] : flowerColors[4]; // lavender/pink patch
      } else if (x < -8 && z > 4 && rand() < 0.35) {
        hex = flowerColors[6]; // poppies
      } else {
        hex = flowerColors[Math.floor(rand() * flowerColors.length)];
      }
      _color.setHex(hex);
      flowerMesh.setColorAt(fi, _color);
      fi++;
    }
    flowerMesh.count = fi;
    flowerMesh.instanceMatrix.needsUpdate = true;
    if (flowerMesh.instanceColor) flowerMesh.instanceColor.needsUpdate = true;
    flowerMesh.computeBoundingSphere();
    this.scene.add(flowerMesh);

    // 6. Broadleaf Trees & Dark Evergreen Pines framed just like Small Magic's vista!
    const barkMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: barkTex,
      roughness: 0.9,
    });

    const broadleafSpots = [
      { x: -16.5, z: -2.0, s: 1.38, seed: 1 }, // Left lush canopy framing the bridge & canal
      { x: 18.5, z: -4.5, s: 1.32, seed: 2 },
      { x: 21.5, z: 4.5, s: 1.35, seed: 3 },
      { x: -18.5, z: -24.5, s: 1.28, seed: 4 },
      { x: 22.5, z: -24.0, s: 1.32, seed: 5 },
      { x: -25.0, z: 12.0, s: 1.4, seed: 6 },
      { x: 26.5, z: -15.0, s: 1.42, seed: 7 },
      { x: -30.0, z: -18.0, s: 1.32, seed: 8 },
      { x: 30.0, z: 14.0, s: 1.24, seed: 9 },
    ];
    broadleafSpots.forEach((t) => {
      const tree = createBroadleafTree(barkMat, t.s, t.seed);
      tree.position.set(t.x, getGroundHeight(t.x, t.z) - 0.15, t.z);
      this.scene.add(tree);
    });

    const pineSpots = [
      { x: -16.5, z: -14.5, s: 1.85 },
      { x: -11.5, z: -19.0, s: 1.6 },
      { x: -28.0, z: -32.0, s: 2.2 },
      { x: -36.0, z: -8.0, s: 2.0 },
      { x: 28.5, z: -34.0, s: 2.1 },
      { x: 38.0, z: -20.0, s: 2.3 },
      { x: -8.0, z: -42.0, s: 1.9 },
      { x: 14.0, z: -46.0, s: 2.0 },
      { x: -22.0, z: 26.0, s: 1.9 },
      { x: 32.0, z: 24.0, s: 1.8 },
    ];
    pineSpots.forEach((p) => {
      const tree = createPineTree(barkMat, p.s);
      tree.position.set(p.x, getGroundHeight(p.x, p.z) - 0.2, p.z);
      this.scene.add(tree);
    });

    // 7. Ambient mossy boulders around the meadow perimeter & pond edge
    const rockGeo = new THREE.DodecahedronGeometry(1, 0);
    const rockMat = new THREE.MeshStandardMaterial({
      color: 0x7d8480,
      roughness: 0.9,
      metalness: 0.04,
    });
    const boulderCoords = [
      { x: -8.2, z: -10.5, s: 1.15 },
      { x: 10.2, z: -18.0, s: 1.3 },
      { x: 13.4, z: 10.5, s: 0.95 },
      { x: -11.0, z: 2.2, s: 1.2 },
      { x: -21.5, z: -1.5, s: 1.35 },
      { x: 7.5, z: -29.0, s: 1.1 },
      { x: -4.2, z: -31.5, s: 1.05 },
    ];
    boulderCoords.forEach((b) => {
      const rock = new THREE.Mesh(rockGeo, rockMat);
      rock.scale.set(b.s * 1.25, b.s * 0.68, b.s);
      rock.position.set(b.x, getGroundHeight(b.x, b.z) + b.s * 0.16, b.z);
      rock.rotation.set(rand() * 0.4, rand() * Math.PI, rand() * 0.3);
      rock.castShadow = true;
      rock.receiveShadow = true;
      this.scene.add(rock);
    });

    // 8. Floating golden pollen / sunlit firefly motes
    const moteCount = 110;
    const motePositions = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      motePositions[i * 3] = (rand() * 2 - 1) * 32;
      motePositions[i * 3 + 1] = 0.8 + rand() * 9.0;
      motePositions[i * 3 + 2] = (rand() * 2 - 1) * 32 - 4;
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePositions, 3));
    this.pollenPoints = new THREE.Points(
      moteGeo,
      new THREE.PointsMaterial({
        map: this.glowTex,
        color: 0xffdf80,
        size: 0.36,
        transparent: true,
        opacity: 0.82,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    this.scene.add(this.pollenPoints);

    // 9. Glowing rotating arcane rune rings hovering around the standing stone circle altar
    this.runeRingGroup = new THREE.Group();
    const altarY = getGroundHeight(STONE_CIRCLE_CENTER.x, STONE_CIRCLE_CENTER.z);
    this.runeRingGroup.position.set(STONE_CIRCLE_CENTER.x, altarY + 0.18, STONE_CIRCLE_CENTER.z);
    const outerRune = new THREE.Mesh(
      new THREE.RingGeometry(4.65, 4.95, 48),
      new THREE.MeshBasicMaterial({
        color: 0x7dd3fc,
        transparent: true,
        opacity: 0.42,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    outerRune.rotation.x = -Math.PI / 2;
    this.runeRingGroup.add(outerRune);

    const innerRune = new THREE.Mesh(
      new THREE.RingGeometry(2.15, 2.38, 32),
      new THREE.MeshBasicMaterial({
        color: 0xfde68a,
        transparent: true,
        opacity: 0.52,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    innerRune.rotation.x = -Math.PI / 2;
    innerRune.position.y = 0.08;
    this.runeRingGroup.add(innerRune);

    const floatingSigil = new THREE.Mesh(
      new THREE.TorusGeometry(1.15, 0.04, 8, 32),
      new THREE.MeshBasicMaterial({
        color: 0x67e8f9,
        transparent: true,
        opacity: 0.45,
        depthWrite: false,
      }),
    );
    floatingSigil.position.y = 2.05;
    floatingSigil.rotation.x = Math.PI * 0.45;
    this.runeRingGroup.add(floatingSigil);

    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const orb = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.14, 0),
        new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xfde68a : 0x7dd3fc }),
      );
      orb.position.set(Math.cos(a) * 4.8, 0.45, Math.sin(a) * 4.8);
      this.runeRingGroup.add(orb);
    }
    this.scene.add(this.runeRingGroup);

    if (this.scene.fog instanceof THREE.FogExp2) {
      this.savedFogColor.copy(this.scene.fog.color);
      this.savedFogDensity = this.scene.fog.density;
    } else if (this.scene.fog instanceof THREE.Fog) {
      this.savedFogColor.copy(this.scene.fog.color);
    }
  }

  private addDestructibleBlock(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    mat: THREE.Material,
    ry = 0,
    temporary = false,
  ): DestructibleBlock {
    const geo = new THREE.BoxGeometry(w, h, d);
    const mesh = new THREE.Mesh(geo, mat.clone());
    mesh.position.set(x, y, z);
    mesh.rotation.y = ry;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    this.scene.add(mesh);

    const baseColor = ((mesh.material as THREE.MeshStandardMaterial).color || new THREE.Color(0xffffff)).clone();
    const block: DestructibleBlock = {
      id: this.nextBlockId++,
      mesh,
      homePos: mesh.position.clone(),
      homeQuat: mesh.quaternion.clone(),
      homeScale: mesh.scale.clone(),
      pos: mesh.position.clone(),
      vel: new THREE.Vector3(),
      angVel: new THREE.Vector3(),
      radius: Math.max(w, h, d) * 0.56,
      intact: true,
      frozen: false,
      scorched: false,
      temporary,
      life: temporary ? 16 : undefined,
      baseColor,
    };
    this.blocks.push(block);
    return block;
  }

  private resetWorldObjects(): void {
    // Clear existing destructibles
    this.blocks.forEach((b) => {
      this.scene.remove(b.mesh);
      b.mesh.geometry.dispose();
      if (Array.isArray(b.mesh.material)) b.mesh.material.forEach((m) => m.dispose());
      else b.mesh.material.dispose();
    });
    this.blocks = [];

    // Clear active spell effects
    this.clearDynamicEntities();

    // 1. Ancient Standing Stone Circle atop the central hill (iconic landmark!)
    const circleCount = 8;
    const circleRadius = 6.2;
    for (let i = 0; i < circleCount; i++) {
      const angle = (i / circleCount) * Math.PI * 2 + 0.15;
      const sx = STONE_CIRCLE_CENTER.x + Math.cos(angle) * circleRadius;
      const sz = STONE_CIRCLE_CENTER.z + Math.sin(angle) * circleRadius;
      const sy = getGroundHeight(sx, sz);

      // Tall slender weathered monolith pillars matching Small Magic's hilltop ruin
      const colH = 2.4 + (i % 2) * 0.45;
      this.addDestructibleBlock(sx, sy + colH * 0.5, sz, 0.78, colH, 0.56, this.stoneMat, -angle + Math.PI / 2);
      this.addDestructibleBlock(sx, sy + colH * 1.4, sz, 0.66, colH * 0.85, 0.48, this.stoneMat, -angle + Math.PI / 2);
    }
    // Stone lintel arches connecting alternate pairs
    for (const pairIdx of [0, 3]) {
      const a1 = (pairIdx / circleCount) * Math.PI * 2 + 0.15;
      const a2 = ((pairIdx + 1) / circleCount) * Math.PI * 2 + 0.15;
      const midA = (a1 + a2) * 0.5;
      const mx = STONE_CIRCLE_CENTER.x + Math.cos(midA) * circleRadius * 0.96;
      const mz = STONE_CIRCLE_CENTER.z + Math.sin(midA) * circleRadius * 0.96;
      const my = getGroundHeight(mx, mz) + 4.7;
      this.addDestructibleBlock(mx, my, mz, 3.8, 0.55, 0.72, this.stoneMat, -midA + Math.PI / 2);
    }
    // Central rune altar stone
    const ay = getGroundHeight(STONE_CIRCLE_CENTER.x, STONE_CIRCLE_CENTER.z);
    this.addDestructibleBlock(
      STONE_CIRCLE_CENTER.x,
      ay + 0.6,
      STONE_CIRCLE_CENTER.z,
      2.0,
      1.2,
      1.1,
      this.stoneMat,
      0.2,
    );

    // 2. Iconic Dutch/Fantasy Destructible Canal Town (arched stone bridge + colorful gable houses + crates!)
    buildCanalTownDestructibles(
      (x, y, z, w, h, d, mat, ry, temporary) => {
        this.addDestructibleBlock(x, y, z, w, h, d, mat, ry, temporary);
      },
      this.stoneMat,
      this.crateMat,
      4,
    );

    // 3. Distant Stone Watchtower on outer meadow hill flank
    const tx = 24.5;
    const tz = -18.5;
    const ty = getGroundHeight(tx, tz);
    for (let floor = 0; floor < 4; floor++) {
      const bw = 1.25;
      const bh = 1.15;
      const off = 1.18;
      const y = ty + bh * 0.5 + floor * bh;
      [
        [tx - off, y, tz - off],
        [tx + off, y, tz - off],
        [tx - off, y, tz + off],
        [tx + off, y, tz + off],
      ].forEach(([bx, by, bz]) => {
        this.addDestructibleBlock(bx, by, bz, bw, bh, bw, this.stoneMat, 0);
      });
    }
    this.addDestructibleBlock(tx, ty + 4.85, tz, 3.2, 0.46, 3.2, this.stoneMat, 0);

    // Reset pond water
    this.waterFrozen = false;
    this.waterFreezeTimer = 0;
    const wMat = this.waterMesh.material as THREE.MeshStandardMaterial;
    wMat.color.setHex(0x3b86b8);
    wMat.roughness = 0.16;
    wMat.opacity = 0.84;

    if (this.state !== 'title') {
      this.spawnMonsterWave(5);
    }
  }

  private clearDynamicEntities(): void {
    this.projectiles.forEach((p) => this.scene.remove(p.mesh));
    this.projectiles = [];
    this.blackHoles.forEach((b) => this.scene.remove(b.group));
    this.blackHoles = [];
    this.tornadoes.forEach((t) => this.scene.remove(t.group));
    this.tornadoes = [];
    this.groundPatches.forEach((g) => this.scene.remove(g.mesh));
    this.groundPatches = [];
    this.lightningBolts.forEach((l) => this.scene.remove(l.line));
    this.lightningBolts = [];
    this.shockwaves.forEach((s) => this.scene.remove(s.mesh));
    this.shockwaves = [];
    this.telegraphs.forEach((t) => this.scene.remove(t.mesh));
    this.telegraphs = [];
    if (this.beamLine) {
      this.scene.remove(this.beamLine);
      this.beamLine = null;
    }
    this.beamTimer = 0;

    // Clean up Anime powers & active domains
    this.giantFists.forEach((f) => {
      this.scene.remove(f.group);
      this.scene.remove(f.telegraph);
    });
    this.giantFists = [];
    this.beams.forEach((b) => this.scene.remove(b.group));
    this.beams = [];
    this.gatlingQueue = 0;
    this.gatlingTimer = 0;
    this.enemyStunTimer = 0;
    this.endDomainEffect();

    // Clean up monsters & shatter shards
    this.monsters.forEach((m) => this.scene.remove(m.rig.group));
    this.monsters = [];
    this.monsterRespawnTimer = 0;
    this.shatterShards.forEach((s) => {
      this.scene.remove(s.mesh);
      s.mesh.geometry.dispose();
      (s.mesh.material as THREE.Material).dispose();
    });
    this.shatterShards = [];
    this.activeMagicFx.forEach((fx) => this.scene.remove(fx.obj));
    this.activeMagicFx = [];
    this.skyMoodTimer = 0;
    this.skyMoodStrength = 0;
    this.nadirDiveTimer = 0;
  }

  private initCharacters(): void {
    this.playerRig = createWizardRig({
      robeColor: 0x423874,
      accentColor: 0xd09e48,
      staffOrbColor: 0xffb347,
      isRival: false,
      shadowTex: this.contactShadowTex,
    });
    this.scene.add(this.playerRig.group);

    // Growing charge orb mounted right in front of the player's staff tip
    this.chargeOrb = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.28, 2),
      new THREE.MeshBasicMaterial({ color: 0xfb923c, transparent: true, opacity: 0.92 }),
    );
    this.chargeOrb.visible = false;
    this.playerRig.staffTip.add(this.chargeOrb);

    // Subtle ground aura ring around hero wizard during heavy casts & anime attacks
    this.castAuraMesh = new THREE.Mesh(
      new THREE.RingGeometry(1.15, 1.48, 32),
      new THREE.MeshBasicMaterial({
        color: 0xfde68a,
        transparent: true,
        opacity: 0.72,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    this.castAuraMesh.rotation.x = -Math.PI / 2;
    this.castAuraMesh.position.y = 0.14;
    this.castAuraMesh.visible = false;
    this.playerRig.group.add(this.castAuraMesh);

    // Transformation aura rig (Phases 2–5: spinning divine halo rings + translucent energy pillar)
    this.transformGroup = new THREE.Group();
    this.transformRings = [];
    const ringConfigs = [
      { r: 1.55, tube: 0.05, y: 1.35, tiltX: Math.PI / 2, tiltZ: 0 },
      { r: 1.15, tube: 0.045, y: 2.35, tiltX: 0.35, tiltZ: 0.25 },
      { r: 2.05, tube: 0.06, y: 0.22, tiltX: Math.PI / 2, tiltZ: 0 },
    ];
    ringConfigs.forEach((cfg) => {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(cfg.r, cfg.tube, 8, 36),
        new THREE.MeshBasicMaterial({
          color: 0xfde047,
          transparent: true,
          opacity: 0.72,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      );
      ring.position.y = cfg.y;
      ring.rotation.set(cfg.tiltX, 0, cfg.tiltZ);
      this.transformGroup.add(ring);
      this.transformRings.push(ring);
    });
    this.transformPillar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.82, 1.32, 5.4, 20, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xfde047,
        transparent: true,
        opacity: 0.11,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    this.transformPillar.position.y = 2.7;
    this.transformGroup.add(this.transformPillar);
    this.transformGroup.visible = false;
    this.playerRig.group.add(this.transformGroup);

    this.rivalRig = createWizardRig({
      robeColor: 0x3b2c4e,
      accentColor: 0xc06c84,
      staffOrbColor: 0xc084fc,
      isRival: true,
      shadowTex: this.contactShadowTex,
    });
    this.scene.add(this.rivalRig.group);

    const obsidian = createObsidianEmberTexture(Math.min(8, this.renderer.capabilities.getMaxAnisotropy()));
    this.bossRig = createHyperionRig({
      obsidianMap: obsidian.map,
      obsidianEmissiveMap: obsidian.emissiveMap,
      shadowTex: this.contactShadowTex,
    });
    this.bossRig.group.visible = false;
    this.scene.add(this.bossRig.group);
  }

  private initParticlePool(): void {
    const geo = new THREE.OctahedronGeometry(0.16, 0);
    const mat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    this.particleMesh = new THREE.InstancedMesh(geo, mat, PARTICLE_POOL_SIZE);
    this.particleMesh.frustumCulled = false;

    for (let i = 0; i < PARTICLE_POOL_SIZE; i++) {
      this.particles.push({
        active: false,
        pos: new THREE.Vector3(),
        vel: new THREE.Vector3(),
        color: new THREE.Color(0xffffff),
        life: 0,
        maxLife: 1,
        size: 1,
        gravity: 0,
      });
      _mat4.makeScale(0, 0, 0);
      this.particleMesh.setMatrixAt(i, _mat4);
      this.particleMesh.setColorAt(i, _color.setHex(0xffffff));
    }
    this.particleMesh.instanceMatrix.needsUpdate = true;
    this.scene.add(this.particleMesh);
  }

  private spawnParticle(
    x: number,
    y: number,
    z: number,
    vx: number,
    vy: number,
    vz: number,
    colorHex: number,
    life = 0.55,
    size = 1.0,
    gravity = -8.0,
  ): void {
    const p = this.particles[this.particleCursor];
    this.particleCursor = (this.particleCursor + 1) % PARTICLE_POOL_SIZE;
    p.active = true;
    p.pos.set(x, y, z);
    p.vel.set(vx, vy, vz);
    p.color.setHex(colorHex);
    p.life = life;
    p.maxLife = life;
    p.size = size;
    p.gravity = gravity;
  }

  private spawnBurst(
    pos: THREE.Vector3,
    count: number,
    colorHex: number,
    speed = 7,
    size = 1.0,
    gravity = -9,
    life = 0.55,
  ): void {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const elev = (Math.random() - 0.15) * Math.PI * 0.7;
      const spd = speed * (0.35 + Math.random() * 0.85);
      this.spawnParticle(
        pos.x + (Math.random() - 0.5) * 0.4,
        pos.y + (Math.random() - 0.5) * 0.4,
        pos.z + (Math.random() - 0.5) * 0.4,
        Math.cos(a) * Math.cos(elev) * spd,
        Math.sin(elev) * spd + 1.8,
        Math.sin(a) * Math.cos(elev) * spd,
        colorHex,
        life * (0.65 + Math.random() * 0.65),
        size * (0.6 + Math.random() * 0.8),
        gravity,
      );
    }
  }

  private positionActorsForTitle(): void {
    // Match Small Magic's iconic title screen composition:
    // Hero wizard on foreground-right dirt path looking up toward the rival mage & standing stone circle!
    this.playerPos.set(5.2, getGroundHeight(5.2, 16.2), 16.2);
    this.playerVel.set(0, 0, 0);
    // rotation.y = Math.PI + 0.25 puts wizard's back toward camera & angled toward rival up the -Z path
    this.playerYaw = Math.PI + 0.34;
    this.playerRig.group.position.copy(this.playerPos);
    this.playerRig.group.rotation.y = this.playerYaw;
    // Dynamic heroic stance holding the curved amber-loop staff high
    this.playerRig.leftLeg.rotation.set(0.32, 0, -0.2);
    this.playerRig.rightLeg.rotation.set(-0.28, 0, 0.22);
    this.playerRig.rightArm.rotation.set(-0.62, 0.18, 0.42);
    this.playerRig.leftArm.rotation.set(0.22, 0, -0.36);

    const ex = getPathCenterX(-9.5);
    this.enemyPos.set(ex, getGroundHeight(ex, -9.5), -9.5);
    this.rivalRig.group.position.copy(this.enemyPos);
    this.rivalRig.group.rotation.y = 0.25;
    this.rivalRig.group.visible = true;
    this.bossRig.group.visible = false;

    this.camCurrentPos.set(0.1, 2.38, 22.8);
    this.camCurrentLook.set(0.85, 3.05, -18.0);
    this.camera.position.copy(this.camCurrentPos);
    this.camera.lookAt(this.camCurrentLook);
  }

  private initBindings(): void {
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('blur', this.handleBlur);
    window.addEventListener('wheel', this.handleWheel, { passive: true });
    document.addEventListener('visibilitychange', this.handleVisibilityChange);
    document.addEventListener('pointerlockchange', this.handlePointerLockChange);

    const canvas = this.renderer.domElement;
    canvas.addEventListener('mousedown', this.handleMouseDown);
    window.addEventListener('mouseup', this.handleMouseUp);
    window.addEventListener('mousemove', this.handleMouseMove);
    document.addEventListener('mouseleave', this.handleMouseLeave);
    canvas.addEventListener('contextmenu', this.handleContextMenu);

    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(this.container);
  }

  private handleResize(): void {
    if (this.disposed) return;
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    if (width <= 0 || height <= 0) return;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  private handleBlur = (): void => {
    this.keys.clear();
    this.mouseLeftDown = false;
    this.mouseRightDown = false;
    this.mouseDragging = false;
    this.freeMouseInit = false;
    this.isCharging = false;
    this.chargeSeconds = 0;
  };

  private handleMouseLeave = (): void => {
    this.freeMouseInit = false;
  };

  private handleVisibilityChange = (): void => {
    if (document.hidden) this.handleBlur();
  };

  private handlePointerLockChange = (): void => {
    this.pointerLocked = document.pointerLockElement === this.renderer.domElement;
    this.freeMouseInit = false;
    this.emitHud();
  };

  private handleContextMenu = (e: MouseEvent): void => {
    e.preventDefault();
  };

  private handleWheel = (e: WheelEvent): void => {
    if (this.state !== 'playing' || this.spellbookOpen || this.cursorUnlocked) return;
    const dir = e.deltaY > 0 ? 1 : -1;
    if (this.deck === 'smallmagic') {
      const next = (this.activeSmallMagicIndex + dir + this.smallMagicRibbon.length) % this.smallMagicRibbon.length;
      this.selectSmallMagicSlot(next);
      return;
    }
    if (this.deck === 'omnigod') {
      const next = (this.activeOmnigodIndex + dir + this.omnigodLoadout.length) % this.omnigodLoadout.length;
      this.selectOmnigodSlot(next);
      return;
    }
    const deckSpells = getDeckSpells(this.deck);
    const idx = Math.max(0, deckSpells.findIndex((s) => s.id === this.activeSpell));
    const nextIdx = (idx + dir + deckSpells.length) % deckSpells.length;
    this.selectSpell(deckSpells[nextIdx].id);
  };

  private handleKeyDown = (e: KeyboardEvent): void => {
    const code = e.code;

    if (
      code === 'Space' ||
      code === 'Tab' ||
      code === 'ArrowUp' ||
      code === 'ArrowDown' ||
      code === 'ArrowLeft' ||
      code === 'ArrowRight'
    ) {
      e.preventDefault();
    }

    if (this.state === 'title') {
      if (code === 'Enter' || code === 'Space') {
        this.startGame(this.mode);
      }
      return;
    }

    if (code === 'KeyP' || code === 'Escape') {
      if (this.spellbookOpen) {
        this.spellbookOpen = false;
        this.emitHud();
        return;
      }
      if (this.state === 'playing') {
        this.setPaused(true);
      } else if (this.state === 'paused') {
        this.setPaused(false);
      }
      return;
    }

    if (code === 'KeyM') {
      this.toggleMute();
      return;
    }

    if (code === 'KeyH') {
      this.showControlsHint = !this.showControlsHint;
      this.emitHud();
      return;
    }

    if (this.state !== 'playing') {
      if (this.state === 'gameover' && (code === 'Enter' || code === 'Space')) {
        this.startGame(this.mode);
      }
      return;
    }

    if (code === 'Tab') {
      this.spellbookOpen = !this.spellbookOpen;
      this.freeMouseInit = false;
      if (this.spellbookOpen) {
        document.exitPointerLock?.();
        this.isCharging = false;
        this.chargeSeconds = 0;
      }
      this.emitHud();
      return;
    }

    // Ctrl toggles free OS cursor anytime so players can click UI without moving the camera
    if ((code === 'ControlLeft' || code === 'ControlRight') && !e.repeat) {
      e.preventDefault();
      this.toggleCursorUnlock();
      return;
    }

    if (this.spellbookOpen) return;

    this.sound.unlock();

    const wasHeld = this.keys.has(code);
    this.keys.add(code);

    // G cycles Elemental -> Anime -> Omnigod decks
    if (!wasHeld && code === 'KeyG') {
      this.toggleDeck();
      return;
    }

    // T cycles live Transformation Phases 1..5
    if (!wasHeld && code === 'KeyT') {
      this.cycleTransformationPhase();
      return;
    }

    // 1-9 spell hotbar selection in active deck
    if (code.startsWith('Digit')) {
      const n = parseInt(code.replace('Digit', ''), 10);
      if (this.deck === 'smallmagic') {
        if (n >= 1 && n <= this.smallMagicRibbon.length) {
          this.selectSmallMagicSlot(n - 1);
        }
      } else if (this.deck === 'omnigod') {
        if (n >= 1 && n <= this.omnigodLoadout.length) {
          this.selectOmnigodSlot(n - 1);
        }
      } else {
        const deckSpells = getDeckSpells(this.deck);
        if (n >= 1 && n <= deckSpells.length) {
          this.selectSpell(deckSpells[n - 1].id);
        }
      }
    }

    if (!wasHeld) {
      if (code === 'Space' && (this.playerOnGround || this.coyoteTimer > 0 || this.jumpsRemaining > 0)) {
        const upDash = this.keys.has('ShiftLeft') || this.keys.has('ShiftRight');
        this.playerVel.y = upDash ? 14.5 : 9.4;
        this.playerOnGround = false;
        this.coyoteTimer = 0;
        this.jumpsRemaining = Math.max(0, this.jumpsRemaining - 1);
        this.sound.playJump();
        this.spawnBurst(this.playerPos, 6, 0xd8f3dc, 3.2, 0.7, -5, 0.35);
      }

      if ((code === 'ShiftLeft' || code === 'ShiftRight') && this.dashCooldown <= 0) {
        this.triggerDash();
      }

      if (code === 'KeyV') {
        this.cycleCameraView();
      }

      if (code === 'KeyF') {
        this.castQuickWallOfStone();
      }

      if (code === 'KeyQ') {
        this.castQuickExplosion();
      }

      if (code === 'KeyE') {
        this.selectSpell('frost');
        this.castFrostStream(0.16);
      }

      if (code === 'KeyR') {
        this.resetWorldObjects();
        this.showComboBanner('Meadow Restored', '#fcd34d', 0);
        this.sound.playRewind();
      }
    }
  };

  private handleKeyUp = (e: KeyboardEvent): void => {
    this.keys.delete(e.code);
  };

  private tryRequestPointerLock(): void {
    if (this.pointerLocked || this.cursorUnlocked || this.state !== 'playing' || this.spellbookOpen) return;
    try {
      const el = this.renderer.domElement as HTMLCanvasElement & {
        requestPointerLock?: () => Promise<void> | void;
      };
      const res = el.requestPointerLock?.();
      if (res && typeof (res as Promise<void>).catch === 'function') {
        (res as Promise<void>).catch(() => {
          // Sandboxed iframes may deny pointer lock; CSS cursor-hidden + free mouse-look keep aiming seamless.
        });
      }
    } catch {
      // Ignore synchronous rejection inside sandboxed iframes.
    }
  }

  private handleMouseDown = (e: MouseEvent): void => {
    if (this.state !== 'playing' || this.spellbookOpen) return;
    this.sound.unlock();
    if (this.cursorUnlocked) {
      // Clicking directly back on the 3D arena re-engages aiming cursor cleanly
      this.cursorUnlocked = false;
      this.freeMouseInit = false;
      this.tryRequestPointerLock();
      this.emitHud();
      return;
    }
    this.tryRequestPointerLock();
    this.updatePointerNDC(e.clientX, e.clientY);

    if (e.button === 0) {
      this.mouseLeftDown = true;
      this.mouseDragging = true;
      this.lastMouseX = e.clientX;
      this.lastMouseY = e.clientY;
      this.isCharging = true;
      this.chargeSeconds = 0;

      // Instant cast trigger for Ward/Rewind (when in Elemental/Anime deck)
      if (this.deck === 'elemental' || this.deck === 'anime') {
        if (this.activeSpell === 'ward') {
          this.wardActive = true;
          this.sound.playWard();
        } else if (this.activeSpell === 'rewind') {
          this.triggerRewindPulse();
        }
      }
    } else if (e.button === 2) {
      this.mouseRightDown = true;
      this.wardActive = true;
      this.sound.playWard();
    }
  };

  private handleMouseUp = (e: MouseEvent): void => {
    if (e.button === 0) {
      if (this.isCharging && this.state === 'playing' && !this.spellbookOpen && !this.cursorUnlocked) {
        if (this.deck === 'smallmagic') {
          const smId = this.smallMagicRibbon[this.activeSmallMagicIndex];
          if (smId) this.castSmallMagicSpell(smId, Math.min(1, this.chargeSeconds / 0.85));
        } else if (this.deck === 'omnigod') {
          const abId = this.omnigodLoadout[this.activeOmnigodIndex];
          if (abId) this.castOmnigodAbility(abId, Math.min(1, this.chargeSeconds / 0.9));
        } else {
          const spell = SPELL_MAP[this.activeSpell];
          if (!spell.isHoldStream && !spell.isDefensive && spell.id !== 'rewind') {
            this.releaseActiveSpell(getChargeRatio(this.chargeSeconds, spell.maxChargeTime));
          }
        }
      }
      this.mouseLeftDown = false;
      this.mouseDragging = false;
      this.isCharging = false;
      this.chargeSeconds = 0;
      if (!this.mouseRightDown) this.wardActive = false;
    } else if (e.button === 2) {
      this.mouseRightDown = false;
      if (!(this.mouseLeftDown && this.deck !== 'omnigod' && this.activeSpell === 'ward')) {
        this.wardActive = false;
      }
    }
  };

  private handleMouseMove = (e: MouseEvent): void => {
    this.updatePointerNDC(e.clientX, e.clientY);
    if (this.state !== 'playing' || this.spellbookOpen || this.cursorUnlocked) {
      this.freeMouseInit = false;
      return;
    }

    if (this.pointerLocked) {
      this.playerYaw -= e.movementX * 0.0028;
      this.playerPitch = Math.max(-0.48, Math.min(0.68, this.playerPitch + e.movementY * 0.0022));
    } else {
      // Free mouse-look without requiring clicking or holding any mouse button
      if (!this.freeMouseInit) {
        this.freeMouseInit = true;
        this.lastFreeMouseX = e.clientX;
        this.lastFreeMouseY = e.clientY;
        return;
      }
      const dx = Math.max(-140, Math.min(140, e.clientX - this.lastFreeMouseX));
      const dy = Math.max(-120, Math.min(120, e.clientY - this.lastFreeMouseY));
      this.lastFreeMouseX = e.clientX;
      this.lastFreeMouseY = e.clientY;
      this.playerYaw -= dx * 0.0038;
      this.playerPitch = Math.max(-0.48, Math.min(0.68, this.playerPitch + dy * 0.0028));
    }
  };

  private updatePointerNDC(clientX: number, clientY: number): void {
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    this.pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
  }

  private getAimTargetPoint(maxDist = 48): THREE.Vector3 {
    this.raycaster.setFromCamera(new THREE.Vector2(0, 0.04), this.camera);
    const hits = this.raycaster.intersectObject(this.terrainMesh, false);
    if (hits.length > 0 && hits[0].distance <= maxDist) {
      return hits[0].point.clone();
    }
    const target = new THREE.Vector3();
    target.copy(this.raycaster.ray.origin).addScaledVector(this.raycaster.ray.direction, maxDist * 0.65);
    return target;
  }

  private getStaffWorldTip(): THREE.Vector3 {
    const tip = new THREE.Vector3();
    this.playerRig.staffTip.getWorldPosition(tip);
    return tip;
  }

  public startGame(mode: GameMode): void {
    this.sound.unlock();
    this.mode = mode;
    this.state = 'playing';
    this.outcome = 'none';
    this.spellbookOpen = false;
    this.freeMouseInit = false;
    this.keys.clear();
    this.mouseLeftDown = false;
    this.mouseRightDown = false;
    this.isCharging = false;
    this.chargeSeconds = 0;
    this.wardActive = false;
    this.rewindActive = false;
    this.score = 0;
    this.comboCount = 0;
    this.comboLabel = '';
    this.comboDisplayTimer = 0;
    this.runElapsed = 0;
    this.damageTaken = 0;
    this.playerHp = this.playerMaxHp;
    this.cooldowns = getInitialCooldowns();
    this.omnigodCooldown = 0;
    this.timeStopTimer = 0;
    this.cursorUnlocked = false;
    this.quickWallCooldown = 0;
    this.explosionCooldown = 0;

    this.resetWorldObjects();

    // Clear sunny sightline facing straight NORTH (-Z) across the turquoise canal, stone bridge & colorful gable town!
    this.playerPos.set(-1.0, getGroundHeight(-1.0, 9.5), 9.5);
    this.playerVel.set(0, 0, 0);
    this.playerYaw = 0.04;
    this.playerPitch = 0.08;
    this.playerOnGround = true;
    this.jumpsRemaining = 2;

    if (mode === 'boss') {
      this.enemyName = 'Hyperion, the Sun That Walks';
      this.enemyMaxHp = 520;
      this.enemyHp = 520;
      this.enemyPhase = 1;
      this.enemyPos.set(1.5, getGroundHeight(1.5, -24), -24);
      this.rivalRig.group.visible = false;
      this.bossRig.group.visible = true;
      this.bossRig.group.position.copy(this.enemyPos);
    } else if (mode === 'duel') {
      this.enemyName = 'Erebus, Rival Mage';
      this.enemyMaxHp = 180;
      this.enemyHp = 180;
      this.enemyPhase = 1;
      const ex = CANAL_BRIDGE_X + 4.8;
      const ez = getRiverCenterZ(ex) + 7.2;
      this.enemyPos.set(ex, getGroundHeight(ex, ez), ez);
      this.rivalRig.group.visible = true;
      this.bossRig.group.visible = false;
      this.rivalRig.group.position.copy(this.enemyPos);
    } else {
      this.enemyName = 'Sparring Mage';
      this.enemyMaxHp = 140;
      this.enemyHp = 140;
      this.enemyPhase = 1;
      const ex = CANAL_BRIDGE_X + 5.8;
      const ez = getRiverCenterZ(ex) + 7.4;
      this.enemyPos.set(ex, getGroundHeight(ex, ez), ez);
      this.rivalRig.group.visible = true;
      this.bossRig.group.visible = false;
      this.rivalRig.group.position.copy(this.enemyPos);
    }
    this.enemyActionTimer = 1.8;
    this.enemyWindupTimer = 0;
    this.enemySlowTimer = 0;
    this.enemyWardTimer = 0;
    this.enemyVel.set(0, 0, 0);

    this.monstersDefeated = 0;
    this.syncBodyState();
    this.renderer.domElement.focus();
    this.tryRequestPointerLock();
    this.emitHud();
  }

  public setPaused(paused: boolean): void {
    if (this.state === 'playing' && paused) {
      this.state = 'paused';
      document.exitPointerLock?.();
      this.keys.clear();
      this.mouseLeftDown = false;
      this.mouseRightDown = false;
      this.isCharging = false;
      this.syncBodyState();
      this.emitHud();
    } else if (this.state === 'paused' && !paused) {
      this.state = 'playing';
      this.freeMouseInit = false;
      this.lastTime = performance.now();
      this.syncBodyState();
      this.renderer.domElement.focus();
      this.emitHud();
    }
  }

  public returnToTitle(): void {
    document.exitPointerLock?.();
    this.state = 'title';
    this.outcome = 'none';
    this.spellbookOpen = false;
    this.freeMouseInit = false;
    this.keys.clear();
    this.mouseLeftDown = false;
    this.mouseRightDown = false;
    this.isCharging = false;
    this.resetWorldObjects();
    this.positionActorsForTitle();
    this.syncBodyState();
    this.emitHud();
  }

  public setDeck(deck: SpellDeck): void {
    if (this.deck === deck) return;
    this.deck = deck;
    if (deck === 'smallmagic') {
      const sp = SMALL_MAGIC_MAP[this.smallMagicRibbon[this.activeSmallMagicIndex]];
      const hex = new THREE.Color(sp?.color ?? '#a855f7').getHex();
      (this.playerRig.staffGlow.material as THREE.MeshBasicMaterial).color.setHex(hex);
      this.triggerCastAura(hex, 0.58);
      this.showComboBanner('Small Magic (24 Spells)', sp?.color ?? '#fde68a', 0);
    } else if (deck === 'omnigod') {
      const ab = getOmnigodAbilityById(this.omnigodLoadout[this.activeOmnigodIndex]);
      const u = UNIVERSES.find((item) => item.id === ab.universe);
      const hex = new THREE.Color(u?.accent ?? '#fde047').getHex();
      (this.playerRig.staffGlow.material as THREE.MeshBasicMaterial).color.setHex(hex);
      this.triggerCastAura(hex, 0.72);
      this.triggerScreenFlash(u?.accent ?? '#fde047');
      this.showComboBanner('THE ABSOLUTE OMNIGOD Deck', '#fde047', 0);
    } else {
      const deckSpells = getDeckSpells(deck);
      if (SPELL_MAP[this.activeSpell].deck !== deck) {
        this.activeSpell = deckSpells[0].id;
      }
      const hex = new THREE.Color(SPELL_MAP[this.activeSpell].color).getHex();
      (this.playerRig.staffGlow.material as THREE.MeshBasicMaterial).color.setHex(hex);
      this.triggerCastAura(deck === 'anime' ? 0xc084fc : 0xfde68a, 0.55);
      this.showComboBanner(deck === 'anime' ? 'Anime Powers Deck' : 'Elemental Deck', deck === 'anime' ? '#c084fc' : '#fde68a', 0);
    }
    this.emitHud();
  }

  public toggleDeck(): void {
    const next: SpellDeck =
      this.deck === 'smallmagic'
        ? 'anime'
        : this.deck === 'anime'
          ? 'omnigod'
          : 'smallmagic';
    this.setDeck(next);
  }

  public selectSmallMagicSlot(slotIndex: number): void {
    if (slotIndex < 0 || slotIndex >= this.smallMagicRibbon.length) return;
    this.deck = 'smallmagic';
    this.activeSmallMagicIndex = slotIndex;
    const sp = SMALL_MAGIC_MAP[this.smallMagicRibbon[slotIndex]];
    const hex = new THREE.Color(sp.color).getHex();
    (this.playerRig.staffGlow.material as THREE.MeshBasicMaterial).color.setHex(hex);
    this.emitHud();
  }

  public equipSmallMagicSpell(spellId: SmallMagicSpellId, ribbonSlot?: number): void {
    const existing = this.smallMagicRibbon.indexOf(spellId);
    if (existing >= 0) {
      this.activeSmallMagicIndex = existing;
    } else {
      const targetIdx =
        typeof ribbonSlot === 'number' && ribbonSlot >= 0 && ribbonSlot < 9
          ? ribbonSlot
          : this.activeSmallMagicIndex;
      this.smallMagicRibbon = this.smallMagicRibbon.map((id, i) => (i === targetIdx ? spellId : id));
      this.activeSmallMagicIndex = targetIdx;
    }
    this.deck = 'smallmagic';
    const sp = SMALL_MAGIC_MAP[spellId];
    const hex = new THREE.Color(sp.color).getHex();
    (this.playerRig.staffGlow.material as THREE.MeshBasicMaterial).color.setHex(hex);
    this.triggerCastAura(hex, 0.52);
    this.emitHud();
  }

  public selectSpell(id: SpellId): void {
    const def = SPELL_MAP[id];
    this.deck = def.deck;
    this.activeSpell = id;
    const hex = new THREE.Color(def.color).getHex();
    (this.playerRig.staffGlow.material as THREE.MeshBasicMaterial).color.setHex(hex);
    this.emitHud();
  }

  public selectOmnigodSlot(slotIndex: number): void {
    if (slotIndex < 0 || slotIndex >= this.omnigodLoadout.length) return;
    this.deck = 'omnigod';
    this.activeOmnigodIndex = slotIndex;
    const ab = getOmnigodAbilityById(this.omnigodLoadout[slotIndex]);
    const u = UNIVERSES.find((item) => item.id === ab.universe);
    const hex = new THREE.Color(u?.accent ?? '#fde047').getHex();
    (this.playerRig.staffGlow.material as THREE.MeshBasicMaterial).color.setHex(hex);
    this.emitHud();
  }

  public equipOmnigodAbility(abilityId: string, castNow = false): void {
    const existingIdx = this.omnigodLoadout.indexOf(abilityId);
    if (existingIdx >= 0) {
      this.activeOmnigodIndex = existingIdx;
    } else {
      this.omnigodLoadout = this.omnigodLoadout.map((id, i) =>
        i === this.activeOmnigodIndex ? abilityId : id,
      );
    }
    this.deck = 'omnigod';
    const ab = getOmnigodAbilityById(abilityId);
    const u = UNIVERSES.find((item) => item.id === ab.universe);
    const hex = new THREE.Color(u?.accent ?? '#fde047').getHex();
    (this.playerRig.staffGlow.material as THREE.MeshBasicMaterial).color.setHex(hex);
    this.triggerCastAura(hex, 0.72);
    this.showComboBanner(`${ab.evolvedNameAr}`, u?.accent ?? '#fde047', 0);
    if (castNow && this.state === 'playing') {
      this.cursorUnlocked = false;
      this.freeMouseInit = false;
      this.omnigodCooldown = 0;
      this.castOmnigodAbility(abilityId, 0.85);
    }
    this.emitHud();
  }

  public equipOmnigodUniverse(universeId: AnimeUniverseId): void {
    const pack = getUniverseLoadout(universeId);
    if (pack.length === 0) return;
    this.omnigodLoadout = pack;
    this.activeOmnigodIndex = 0;
    this.deck = 'omnigod';
    const u = UNIVERSES.find((item) => item.id === universeId);
    const hex = new THREE.Color(u?.accent ?? '#fde047').getHex();
    (this.playerRig.staffGlow.material as THREE.MeshBasicMaterial).color.setHex(hex);
    this.triggerCastAura(hex, 0.9);
    this.triggerScreenFlash(u?.accent ?? '#fde047');
    this.showComboBanner(`مجموعة عالم ${u?.arabicName ?? universeId}`, u?.accent ?? '#fde047', 0);
    this.emitHud();
  }

  public toggleCursorUnlock(): void {
    if (this.state !== 'playing') return;
    this.cursorUnlocked = !this.cursorUnlocked;
    this.freeMouseInit = false;
    if (this.cursorUnlocked) {
      document.exitPointerLock?.();
      this.isCharging = false;
      this.chargeSeconds = 0;
      this.mouseLeftDown = false;
    } else {
      this.tryRequestPointerLock();
    }
    this.emitHud();
  }

  public cycleTransformationPhase(): void {
    const next = this.transformationPhase >= 5 ? 1 : this.transformationPhase + 1;
    this.setTransformationPhase(next);
  }

  public setTransformationPhase(phase: number): void {
    const clamped = Math.max(1, Math.min(5, Math.round(phase)));
    this.transformationPhase = clamped;
    const info = TRANSFORMATION_PHASES.find((p) => p.phase === clamped) ?? TRANSFORMATION_PHASES[0];
    const hex = new THREE.Color(info.color).getHex();

    // Update 3D aura pillar & counter-rotating halo rings immediately
    if (this.transformGroup && this.transformPillar) {
      this.transformGroup.visible = clamped >= 2;
      (this.transformPillar.material as THREE.MeshBasicMaterial).color.setHex(hex);
      this.transformRings.forEach((ring) => {
        (ring.material as THREE.MeshBasicMaterial).color.setHex(hex);
      });
    }

    // Dramatic transformation burst, shockwaves, FOV punch, hitstop & screen flash
    this.transformBurstTimer = 1.15;
    this.playerStaffKick = 1.1;
    this.fovKick = Math.max(this.fovKick, 6 + clamped * 2.2);
    this.trauma = Math.min(1, this.trauma + 0.35 + clamped * 0.1);
    this.hitstopTimer = Math.max(this.hitstopTimer, 0.04);
    this.triggerCastAura(hex, 1.2);
    this.triggerScreenFlash(info.color);
    this.spawnShockwave(this.playerPos.clone().add(new THREE.Vector3(0, 0.4, 0)), 10 + clamped * 4, hex, 0.72);
    this.spawnShockwave(this.playerPos.clone().add(new THREE.Vector3(0, 1.6, 0)), 7 + clamped * 2.8, 0xffffff, 0.52);
    this.spawnBurst(this.playerPos.clone().add(new THREE.Vector3(0, 1.8, 0)), 22 + clamped * 6, hex, 11 + clamped * 2, 1.15, -2.5, 0.78);
    if (clamped >= 3) {
      this.spawnLightningBolt(
        this.playerPos.clone().add(new THREE.Vector3(0, 26, 0)),
        this.playerPos.clone().add(new THREE.Vector3(0, 0.5, 0)),
        hex,
      );
      this.sound.playExplosion(0.95);
    } else {
      this.sound.playRewind();
    }
    this.showComboBanner(`PHASE ${clamped}/5 · ${info.arabicName}`, info.color, 100 * clamped);
    this.emitHud();
  }

  private triggerScreenFlash(color: string): void {
    this.screenFlashColor = color;
    this.screenFlashSeq++;
  }

  public toggleSpellbook(): void {
    if (this.state !== 'playing') return;
    this.spellbookOpen = !this.spellbookOpen;
    this.freeMouseInit = false;
    if (this.spellbookOpen) document.exitPointerLock?.();
    this.emitHud();
  }

  public cycleCameraView(): void {
    const order: CameraViewMode[] = ['shoulder', 'close', 'panoramic'];
    const idx = (order.indexOf(this.cameraView) + 1) % order.length;
    this.cameraView = order[idx];
    this.emitHud();
  }

  public toggleMute(): void {
    this.sound.setMuted(!this.sound.isMuted());
    this.emitHud();
  }

  public toggleControlsHint(): void {
    this.showControlsHint = !this.showControlsHint;
    this.emitHud();
  }

  public resetWorld(): void {
    this.resetWorldObjects();
    this.sound.playRewind();
    this.showComboBanner('World Restored', '#fcd34d', 0);
    this.emitHud();
  }

  private syncBodyState(): void {
    document.body.dataset.state = this.state;
  }

  private triggerDash(): void {
    this.dashTimer = 0.2;
    this.dashCooldown = 0.65;
    const forward = new THREE.Vector3(-Math.sin(this.playerYaw), 0, -Math.cos(this.playerYaw));
    const right = new THREE.Vector3(Math.cos(this.playerYaw), 0, -Math.sin(this.playerYaw));
    const dir = new THREE.Vector3();
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) dir.add(forward);
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) dir.sub(forward);
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) dir.add(right);
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) dir.sub(right);
    if (dir.lengthSq() < 0.01) dir.copy(forward);
    dir.normalize();
    this.playerVel.x = dir.x * 22;
    this.playerVel.z = dir.z * 22;
    if (this.keys.has('Space')) this.playerVel.y = Math.max(this.playerVel.y, 12);
    this.sound.playDash();
    this.spawnBurst(this.playerPos, 10, 0x93c5fd, 5.5, 0.75, -2, 0.35);
  }

  private releaseActiveSpell(chargeRatio: number): void {
    const id = this.activeSpell;
    if (this.cooldowns[id] > 0) return;

    const spell = SPELL_MAP[id];
    this.cooldowns[id] = spell.cooldown;
    this.lastSpellCast = spell.name;

    // Staff recoil, brief impact flash & glowing arcane aura burst
    this.playerRig.rightArm.rotation.x = -1.35;
    this.playerStaffKick = 0.85;
    this.triggerCastAura(new THREE.Color(spell.color).getHex(), spell.deck === 'anime' ? 0.82 : 0.45);
    if (spell.deck === 'anime' || chargeRatio > 0.55) {
      this.triggerScreenFlash(spell.color);
      this.fovKick = Math.max(this.fovKick, 4.2 + chargeRatio * 3.5);
    }

    switch (id) {
      case 'lightning':
        this.castLightning(chargeRatio);
        break;
      case 'fire':
        this.castFireball(chargeRatio);
        break;
      case 'stone':
        this.castStoneSpell(chargeRatio);
        break;
      case 'cleave':
        this.castCleave(chargeRatio);
        break;
      case 'wind':
        this.castWindGust(chargeRatio);
        break;
      case 'singularity':
        this.castSingularity(chargeRatio);
        break;
      case 'rewind':
        this.triggerRewindPulse();
        break;
      // 9 Anime Powers
      case 'hollow_purple':
        this.castHollowPurple(chargeRatio);
        break;
      case 'malevolent_shrine':
        this.castMalevolentShrine();
        break;
      case 'unlimited_void':
        this.castUnlimitedVoid();
        break;
      case 'bajrang_gun':
        this.castBajrangGun(chargeRatio);
        break;
      case 'jet_gatling':
        this.castJetGatling();
        break;
      case 'kamehameha':
        this.castKamehameha(chargeRatio);
        break;
      case 'rasenshuriken':
        this.castRasenshuriken(chargeRatio);
        break;
      case 'getsuga_tenshou':
        this.castGetsugaTenshou(chargeRatio);
        break;
      case 'amaterasu':
        this.castAmaterasu(chargeRatio);
        break;
      default:
        break;
    }
  }

  private triggerCastAura(colorHex: number, duration = 0.45): void {
    this.castAuraTimer = Math.max(this.castAuraTimer, duration);
    if (this.castAuraMesh) {
      this.castAuraMesh.visible = true;
      (this.castAuraMesh.material as THREE.MeshBasicMaterial).color.setHex(colorHex);
    }
  }

  private setSkyMood(hexColor: number, strength: number, duration: number): void {
    this.skyMoodColor.setHex(hexColor);
    this.skyMoodStrength = Math.max(this.skyMoodStrength, strength);
    this.skyMoodTimer = Math.max(this.skyMoodTimer, duration);
  }

  private spawnMagicFx(
    obj: THREE.Object3D,
    maxLife: number,
    opts?: { spinY?: number; spinZ?: number; riseSpeed?: number; growRate?: number; fade?: boolean },
  ): void {
    this.scene.add(obj);
    this.activeMagicFx.push({
      obj,
      life: maxLife,
      maxLife,
      spinY: opts?.spinY,
      spinZ: opts?.spinZ,
      riseSpeed: opts?.riseSpeed,
      growRate: opts?.growRate,
      fade: opts?.fade ?? true,
    });
  }

  private castSmallMagicSpell(id: SmallMagicSpellId, chargeRatio = 0.5): void {
    if (this.smallMagicCooldown > 0) return;
    const sp = SMALL_MAGIC_MAP[id];
    this.smallMagicMaxCooldown = sp.cooldown;
    this.smallMagicCooldown = sp.cooldown;
    this.lastSpellCast = sp.name;

    const hex = new THREE.Color(sp.color).getHex();
    const glowHex = new THREE.Color(sp.glowColor).getHex();
    const start = this.getStaffWorldTip();
    const target = this.getAimTargetPoint(48);
    const groundTarget = target.clone();
    groundTarget.y = Math.max(WATER_LEVEL + 0.15, getGroundHeight(groundTarget.x, groundTarget.z)) + 0.18;

    this.playerRig.rightArm.rotation.x = -1.42;
    this.playerStaffKick = 0.92;
    this.triggerCastAura(hex, 0.7);
    this.fovKick = Math.max(this.fovKick, 4.5 + chargeRatio * 3.5);
    this.showComboBanner(sp.name, sp.color, 0);

    switch (id) {
      case 'purple': {
        // Red & Blue collide ahead of the caster in purple lightning then fire a massive void sphere!
        this.setSkyMood(0x1e0838, 0.58, 1.25);
        this.triggerScreenFlash('#c084fc');
        const fwd = new THREE.Vector3(-Math.sin(this.playerYaw), 0, -Math.cos(this.playerYaw)).normalize();
        const right = new THREE.Vector3(-fwd.z, 0, fwd.x);
        const converge = start.clone().addScaledVector(fwd, 5.2).add(new THREE.Vector3(0, 0.65, 0));
        const redPos = converge.clone().addScaledVector(right, -2.1);
        const bluePos = converge.clone().addScaledVector(right, 2.1);

        const makeLuminousOrb = (color: number, coreColor: number) => {
          const g = new THREE.Group();
          const outer = new THREE.Mesh(
            new THREE.SphereGeometry(0.62, 16, 12),
            new THREE.MeshBasicMaterial({
              color,
              transparent: true,
              opacity: 0.72,
              blending: THREE.AdditiveBlending,
              depthWrite: false,
            }),
          );
          const inner = new THREE.Mesh(
            new THREE.SphereGeometry(0.3, 12, 10),
            new THREE.MeshBasicMaterial({ color: coreColor }),
          );
          g.add(outer, inner);
          return g;
        };

        const redOrb = makeLuminousOrb(0xef4444, 0xffe4e6);
        redOrb.position.copy(redPos);
        this.spawnMagicFx(redOrb, 0.36, { growRate: 0.55 });
        const blueOrb = makeLuminousOrb(0x3b82f6, 0xe0f2fe);
        blueOrb.position.copy(bluePos);
        this.spawnMagicFx(blueOrb, 0.36, { growRate: 0.55 });
        this.spawnLightningBolt(redPos, bluePos, 0xe9d5ff);
        this.castHollowPurple(Math.max(chargeRatio, 0.85));
        break;
      }
      case 'zeus_spear': {
        // Storm-grey sky + giant branching lightning spear + electric ground rune circle!
        this.setSkyMood(0x1b2b48, 0.72, 1.55);
        this.triggerScreenFlash('#7dd3fc');
        const ring = createMagicCircleMesh(sp.radius * 0.95, '#38bdf8', '#e0f2fe', 0.92);
        ring.position.copy(groundTarget);
        this.spawnMagicFx(ring, 2.2, { spinY: 0.75 });
        const skyTop = target.clone().add(new THREE.Vector3(0, 46, 0));
        for (let i = 0; i < 6; i++) {
          const offset = new THREE.Vector3((Math.random() - 0.5) * 4.5, 0, (Math.random() - 0.5) * 4.5);
          this.spawnLightningBolt(skyTop.clone().add(offset), groundTarget.clone().add(offset.multiplyScalar(0.35)), i % 2 === 0 ? 0xffffff : 0x38bdf8);
        }
        const spear = new THREE.Mesh(
          new THREE.CylinderGeometry(0.45, 1.15, 44, 10),
          new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending }),
        );
        spear.position.set(groundTarget.x, groundTarget.y + 22, groundTarget.z);
        this.spawnMagicFx(spear, 0.42, { growRate: -0.6 });
        this.spawnShockwave(groundTarget, sp.radius * 1.4, 0x38bdf8, 0.65);
        this.spawnBurst(groundTarget, 34, 0x7dd3fc, 16, 1.4, -10, 0.75);
        this.applyExplosionDamage(groundTarget, sp.radius, sp.damage, sp.knockback, 'none', true);
        this.sound.playExplosion(1.1);
        this.trauma = Math.min(1, this.trauma + 0.62);
        break;
      }
      case 'shrine': {
        this.setSkyMood(0x3a050b, 0.72, 2.2);
        const ring = createMagicCircleMesh(14, '#ef4444', '#fca5a5', 0.9);
        ring.position.copy(this.playerPos).setY(this.playerPos.y + 0.25);
        this.spawnMagicFx(ring, 2.6, { spinY: -0.6 });
        this.castMalevolentShrine();
        break;
      }
      case 'explosion': {
        // 3 stacked pink/gold rune circles in the sky above target → colossal fiery mushroom cloud!
        this.triggerScreenFlash('#fb923c');
        [10, 14, 18].forEach((hy, idx) => {
          const c = createMagicCircleMesh(5.5 + idx * 2.2, '#f97316', '#fde68a', 0.88);
          c.position.set(groundTarget.x, groundTarget.y + hy, groundTarget.z);
          this.spawnMagicFx(c, 1.4, { spinY: idx % 2 === 0 ? 1.1 : -1.1 });
        });
        const mushroom = createExplosionMushroom(0xf97316);
        mushroom.position.copy(groundTarget);
        this.spawnMagicFx(mushroom, 2.3, { riseSpeed: 1.8, growRate: 0.48 });
        this.spawnShockwave(groundTarget, sp.radius * 1.5, 0xfb923c, 0.78);
        this.spawnBurst(groundTarget, 48, 0xf97316, 20, 1.6, -12, 1.0);
        this.applyExplosionDamage(groundTarget, sp.radius, sp.damage, sp.knockback, 'fire', true);
        this.sound.playExplosion(1.3);
        this.trauma = Math.min(1, this.trauma + 0.82);
        break;
      }
      case 'zenith': {
        // Giant blazing sun orb overhead + golden flash + mushroom explosion!
        this.setSkyMood(0x522108, 0.55, 1.8);
        this.triggerScreenFlash('#fde047');
        const sunOrb = createZenithSunOrb();
        sunOrb.position.set(groundTarget.x, groundTarget.y + 13, groundTarget.z);
        this.spawnMagicFx(sunOrb, 1.35, { spinY: 0.9, riseSpeed: -7.5, growRate: 0.35 });
        const ring = createMagicCircleMesh(12, '#f59e0b', '#fff7ed', 0.9);
        ring.position.copy(groundTarget);
        this.spawnMagicFx(ring, 1.9, { spinY: 0.65 });
        const mushroom = createExplosionMushroom(0xf59e0b);
        mushroom.position.copy(groundTarget);
        this.spawnMagicFx(mushroom, 2.5, { riseSpeed: 2.1, growRate: 0.55 });
        this.spawnShockwave(groundTarget, sp.radius * 1.55, 0xfde047, 0.82);
        this.spawnBurst(groundTarget, 50, 0xfde047, 22, 1.65, -10, 1.05);
        this.applyExplosionDamage(groundTarget, sp.radius, sp.damage, sp.knockback, 'fire', true);
        this.sound.playExplosion(1.35);
        this.trauma = Math.min(1, this.trauma + 0.9);
        break;
      }
      case 'nadir': {
        // Launch caster high into the sky inside a glowing blue pillar & rune circle, then slam down!
        this.setSkyMood(0x0c284a, 0.55, 1.4);
        this.triggerScreenFlash('#60a5fa');
        this.playerVel.y = 22;
        this.playerOnGround = false;
        const skyRing = createMagicCircleMesh(6.5, '#38bdf8', '#e0f2fe', 0.95);
        skyRing.position.copy(this.playerPos).add(new THREE.Vector3(0, 6.5, 0));
        this.spawnMagicFx(skyRing, 1.2, { spinY: 2.2, riseSpeed: 3.5 });
        const pillar = new THREE.Mesh(
          new THREE.CylinderGeometry(1.5, 2.6, 26, 12, 1, true),
          new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.42, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }),
        );
        pillar.position.copy(this.playerPos).add(new THREE.Vector3(0, 11, 0));
        this.spawnMagicFx(pillar, 0.65);
        this.nadirDiveTarget.copy(groundTarget);
        this.nadirDiveTimer = 0.58;
        this.sound.playDash();
        break;
      }
      case 'doom': {
        // Terrifying crimson-black eclipse with spiky white-red flare devouring the canal town!
        this.setSkyMood(0x2e0207, 0.85, 2.6);
        this.triggerScreenFlash('#ef4444');
        const eclipse = createDoomEclipse();
        eclipse.position.set(groundTarget.x, groundTarget.y + 15, groundTarget.z);
        this.spawnMagicFx(eclipse, 2.5, { spinZ: 0.42, growRate: 0.25 });
        const ring = createMagicCircleMesh(16, '#ef4444', '#fecaca', 0.92);
        ring.position.copy(groundTarget);
        this.spawnMagicFx(ring, 2.4, { spinY: -0.9 });
        this.spawnShockwave(groundTarget, sp.radius * 1.6, 0xef4444, 0.9);
        this.spawnBurst(groundTarget, 52, 0xdc2626, 22, 1.7, -8, 1.05);
        this.applyExplosionDamage(groundTarget, sp.radius, sp.damage, sp.knockback, 'amaterasu', true);
        this.sound.playExplosion(1.4);
        this.trauma = Math.min(1, this.trauma + 0.95);
        break;
      }
      case 'gaze': {
        // Twin gigantic glowing orange-pink eyes open across the sky firing beams down onto a scarlet target ring!
        this.setSkyMood(0x2d0f1d, 0.62, 2.3);
        this.triggerScreenFlash('#fb923c');
        const eyes = createGazeSkyEyes();
        eyes.position.set(groundTarget.x, groundTarget.y + 18, groundTarget.z - 2);
        eyes.lookAt(this.camera.position);
        this.spawnMagicFx(eyes, 2.3, { fade: true });
        const ring = createMagicCircleMesh(11.5, '#fb923c', '#fda4af', 0.95);
        ring.position.copy(groundTarget);
        this.spawnMagicFx(ring, 2.3, { spinY: 0.85 });
        [-4.5, 4.5].forEach((ox) => {
          const beamStart = eyes.position.clone().add(new THREE.Vector3(ox, 0, 0));
          this.spawnLightningBolt(beamStart, groundTarget, 0xfb923c);
          this.spawnLightningBolt(beamStart, groundTarget, 0xfde047);
        });
        this.spawnShockwave(groundTarget, sp.radius * 1.35, 0xfb923c, 0.72);
        this.spawnBurst(groundTarget, 36, 0xf97316, 16, 1.4, -8, 0.85);
        this.applyExplosionDamage(groundTarget, sp.radius, sp.damage, sp.knockback, 'fire', true);
        this.sound.playExplosion(1.1);
        this.trauma = Math.min(1, this.trauma + 0.65);
        break;
      }
      case 'rift': {
        // Jagged vertical dark void chasm tears straight through the canal town!
        this.setSkyMood(0x0c1b2e, 0.68, 2.4);
        this.triggerScreenFlash('#2dd4bf');
        const rift = createVoidRiftChasm();
        rift.position.set(groundTarget.x, groundTarget.y - 1.2, groundTarget.z);
        rift.rotation.y = this.playerYaw;
        this.spawnMagicFx(rift, 2.6, { growRate: 0.12 });
        const ring = createMagicCircleMesh(12, '#2dd4bf', '#e0f2fe', 0.82);
        ring.position.copy(groundTarget);
        this.spawnMagicFx(ring, 2.1, { spinY: -0.7 });
        this.spawnShockwave(groundTarget, sp.radius * 1.5, 0x38bdf8, 0.82);
        this.spawnBurst(groundTarget, 42, 0x38bdf8, 19, 1.5, -10, 0.9);
        this.applyExplosionDamage(groundTarget, sp.radius, sp.damage, sp.knockback, 'none', true);
        this.sound.playExplosion(1.25);
        this.trauma = Math.min(1, this.trauma + 0.8);
        break;
      }
      case 'constellation': {
        // Spiral ring of glowing white rune circles shooting piercing star beams!
        this.setSkyMood(0x161233, 0.45, 1.5);
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          const p = start.clone().add(new THREE.Vector3(Math.cos(a) * 3.2, 1.4 + Math.sin(a) * 1.8, Math.sin(a) * 0.8));
          const c = createMagicCircleMesh(1.35, '#e0e7ff', '#ffffff', 0.96);
          c.position.copy(p);
          c.lookAt(groundTarget);
          this.spawnMagicFx(c, 1.1, { spinZ: 2.0 });
          this.spawnLightningBolt(p, groundTarget.clone().add(new THREE.Vector3((Math.random() - 0.5) * 3.5, 0.5, (Math.random() - 0.5) * 3.5)), 0xe0f2fe);
        }
        this.spawnShockwave(groundTarget, sp.radius * 1.25, 0xc4b5fd, 0.6);
        this.spawnBurst(groundTarget, 30, 0xf8fafc, 14, 1.25, -4, 0.72);
        this.applyExplosionDamage(groundTarget, sp.radius, sp.damage, sp.knockback, 'none', true);
        this.sound.playSlashWave();
        this.trauma = Math.min(1, this.trauma + 0.48);
        break;
      }
      case 'blue': {
        // Sky darkens indigo-blue; swirling vortex orb drags houses in then bursts!
        this.setSkyMood(0x0b1a3d, 0.62, 1.9);
        this.triggerScreenFlash('#3b82f6');
        const orb = new THREE.Mesh(
          new THREE.SphereGeometry(2.6, 20, 16),
          new THREE.MeshBasicMaterial({ color: 0x2563eb, transparent: true, opacity: 0.82 }),
        );
        orb.position.copy(groundTarget).add(new THREE.Vector3(0, 3.8, 0));
        this.spawnMagicFx(orb, 1.4, { growRate: 0.55 });
        const ring = createMagicCircleMesh(sp.radius * 0.88, '#3b82f6', '#bae6fd', 0.92);
        ring.position.copy(groundTarget);
        this.spawnMagicFx(ring, 1.8, { spinY: 2.4 });
        this.castSingularity(0.8);
        break;
      }
      case 'red': {
        // Snappy crimson repulsion blast throwing facades flying!
        this.triggerScreenFlash('#ef4444');
        this.spawnShockwave(groundTarget, sp.radius * 1.35, 0xef4444, 0.58);
        this.spawnBurst(groundTarget, 32, 0xef4444, 18, 1.35, -8, 0.72);
        this.applyExplosionDamage(groundTarget, sp.radius, sp.damage, sp.knockback, 'none', true);
        this.sound.playExplosion(0.95);
        this.trauma = Math.min(1, this.trauma + 0.45);
        break;
      }
      case 'tornado': {
        const ring = createMagicCircleMesh(11, '#7dd3fc', '#f1f5f9', 0.85);
        ring.position.set(groundTarget.x, groundTarget.y + 16, groundTarget.z);
        this.spawnMagicFx(ring, 2.2, { spinY: 2.4 });
        const dir = groundTarget.clone().sub(this.playerPos).setY(0).normalize();
        this.spawnFireTornado(groundTarget, dir);
        this.applyExplosionDamage(groundTarget, sp.radius, sp.damage * 0.65, sp.knockback, 'none', true);
        this.sound.playWind();
        break;
      }
      case 'singularity':
        this.setSkyMood(0x160a30, 0.58, 1.9);
        this.castSingularity(Math.max(chargeRatio, 0.75));
        break;
      case 'gather': {
        const ring = createMagicCircleMesh(12, '#eab308', '#fef08a', 0.9);
        ring.position.copy(groundTarget);
        this.spawnMagicFx(ring, 1.6, { spinY: -1.4 });
        this.castSingularity(0.5);
        break;
      }
      case 'time':
        this.triggerRewindPulse();
        this.timeStopTimer = 2.6;
        this.showComboBanner('Time Rewound', '#fde047', 0);
        break;
      case 'growth':
        this.triggerRewindPulse();
        this.spawnBurst(groundTarget, 26, 0x4ade80, 12, 1.2, -3, 0.85);
        this.spawnShockwave(groundTarget, 10, 0x4ade80, 0.7);
        break;
      case 'cleave':
        this.castCleave(Math.max(chargeRatio, 0.75));
        break;
      case 'fire':
        this.castFireball(Math.max(chargeRatio, 0.6));
        break;
      case 'vermilion':
        this.castFireball(1.0);
        this.castAmaterasu(0.6);
        break;
      case 'frost':
        this.castFrostStream(0.32);
        this.spawnShockwave(groundTarget, 8, 0x67e8f9, 0.5);
        break;
      case 'wind':
        this.castWindGust(Math.max(chargeRatio, 0.7));
        break;
      case 'earth':
        this.castQuickWallOfStone();
        this.castStoneSpell(0.8);
        break;
      case 'chains': {
        const ring = createMagicCircleMesh(8.5, '#facc15', '#fef9c3', 0.92);
        ring.position.copy(groundTarget);
        this.spawnMagicFx(ring, 1.8, { spinY: 1.5 });
        this.enemyStunTimer = Math.max(this.enemyStunTimer, 2.5);
        this.applyExplosionDamage(groundTarget, sp.radius, sp.damage, sp.knockback, 'none', true);
        this.spawnBurst(groundTarget, 24, 0xfacc15, 13, 1.15, -4, 0.65);
        this.sound.playLightning(0.8);
        break;
      }
      default:
        void glowHex;
        break;
    }
  }

  private castOmnigodAbility(abilityId: string, chargeRatio = 0.5): void {
    if (this.omnigodCooldown > 0) return;
    const ab = getOmnigodAbilityById(abilityId);
    const u = UNIVERSES.find((item) => item.id === ab.universe);
    const accentStr = u?.accent ?? '#fde047';
    const accentHex = new THREE.Color(accentStr).getHex();
    const mult = getOmnigodPhaseMultiplier(this.transformationPhase);
    const kind = getOmnigodEffectKind(abilityId);

    this.omnigodMaxCooldown = getOmnigodAbilityCooldown(ab) / mult.speed;
    this.omnigodCooldown = this.omnigodMaxCooldown;
    this.lastSpellCast = ab.originalName;
    this.playerRig.rightArm.rotation.x = -1.55;
    this.playerStaffKick = 1.05;
    this.triggerCastAura(accentHex, 0.95);
    this.triggerScreenFlash(accentStr);
    this.fovKick = Math.max(this.fovKick, 4.8 + this.transformationPhase * 1.1);

    const target = this.getAimTargetPoint(44);
    const forward = new THREE.Vector3(-Math.sin(this.playerYaw), 0, -Math.cos(this.playerYaw)).normalize();
    const dmg = (base: number) => Math.round(base * (1 + chargeRatio * 0.55) * mult.damage);
    const rad = (base: number) => base * (1 + chargeRatio * 0.35) * mult.radius;

    switch (kind) {
      case 'void_domain':
        this.castUnlimitedVoid();
        break;
      case 'shrine_domain':
        this.castMalevolentShrine();
        break;
      case 'hollow_purple':
        this.castHollowPurple(Math.max(chargeRatio, 0.65));
        break;
      case 'bajrang_fist':
        this.castBajrangGun(Math.max(chargeRatio, 0.6));
        break;
      case 'gatling_storm':
        this.castJetGatling();
        this.spawnBurst(this.playerPos.clone().add(new THREE.Vector3(0, 1.5, 0)), 18, accentHex, 9, 1.0, 0, 0.45);
        break;
      case 'erasure_nova': {
        this.spawnShockwave(target, rad(15), accentHex, 0.72);
        this.spawnShockwave(target, rad(10.5), 0xffffff, 0.5);
        this.spawnShockwave(target, rad(20), 0x1e0533, 0.88);
        this.spawnBurst(target, 42, accentHex, 17, 1.45, -3, 0.8);
        this.spawnBurst(target, 20, 0xffffff, 13, 1.1, 1.5, 0.55);
        this.applyExplosionDamage(target, rad(13), dmg(88), 32, 'hollow_purple', true);
        this.spawnLightningBolt(
          target.clone().add(new THREE.Vector3(0, 28, 0)),
          target,
          accentHex,
        );
        this.sound.playExplosion(1.45);
        this.trauma = Math.min(1, this.trauma + 0.78);
        this.hitstopTimer = Math.max(this.hitstopTimer, 0.062);
        break;
      }
      case 'world_slash': {
        // Twin dimensional intersecting slash arcs + long cleave ray
        const slashCenter = this.playerPos.clone().add(new THREE.Vector3(0, 1.6, 0)).addScaledVector(forward, 7.5);
        for (let k = 0; k < 3; k++) {
          const arcMesh = new THREE.Mesh(
            new THREE.RingGeometry(1.8 + k * 0.6, 4.4 + k * 1.1, 28, 1, -1.15, 2.3),
            new THREE.MeshBasicMaterial({
              color: k === 1 ? 0xffffff : accentHex,
              side: THREE.DoubleSide,
              transparent: true,
              opacity: 0.96,
              blending: THREE.AdditiveBlending,
              depthWrite: false,
            }),
          );
          arcMesh.position.copy(slashCenter);
          arcMesh.rotation.set(Math.PI / 2 + (k - 1) * 0.45, this.playerYaw - Math.PI / 2, (k - 1) * 0.3);
          this.scene.add(arcMesh);
          this.shockwaves.push({ mesh: arcMesh, pos: slashCenter, life: 0.36, maxLife: 0.36, maxRadius: 7.5 });
        }
        this.spawnLightningBolt(
          slashCenter.clone().add(new THREE.Vector3(-9, 3, -4)),
          slashCenter.clone().add(new THREE.Vector3(9, -1, 4)),
          accentHex,
        );
        this.spawnBurst(slashCenter, 28, accentHex, 14, 0.95, -2, 0.55);
        this.applyExplosionDamage(slashCenter, rad(11.5), dmg(76), 28, 'cleave', true);
        this.sound.playSlashWave();
        this.trauma = Math.min(1, this.trauma + 0.52);
        this.hitstopTimer = Math.max(this.hitstopTimer, 0.048);
        break;
      }
      case 'solar_inferno': {
        this.spawnShockwave(target, rad(14), 0xf97316, 0.68);
        this.spawnShockwave(target, rad(9), 0xfef08a, 0.46);
        this.spawnBurst(target, 42, 0xfde047, 15, 1.35, -3.5, 0.8);
        this.spawnBurst(target, 24, 0xef4444, 11, 1.5, 2.2, 0.9);
        this.addGroundPatch(target, rad(6), 'fire', 11);
        this.spawnFireTornado(target, forward);
        this.applyExplosionDamage(target, rad(11.5), dmg(82), 26, 'fire', true);
        this.sound.playExplosion(1.3);
        this.trauma = Math.min(1, this.trauma + 0.6);
        this.hitstopTimer = Math.max(this.hitstopTimer, 0.05);
        break;
      }
      case 'concept_freeze': {
        this.freezePond();
        this.addGroundPatch(target, rad(7.5), 'ice', 16);
        this.spawnShockwave(target, rad(18), 0x67e8f9, 0.72);
        this.spawnShockwave(target, rad(12), 0xe0f2fe, 0.52);
        this.spawnBurst(target, 38, 0xbae6fd, 14, 1.25, -4, 0.72);
        this.enemySlowTimer = 6.5;
        this.enemyStunTimer = Math.max(this.enemyStunTimer, 3.8);
        this.timeStopTimer = Math.max(this.timeStopTimer, 2.4);
        this.applyExplosionDamage(target, rad(14), dmg(64), 14, 'frost', true);
        this.sound.playFrost();
        this.trauma = Math.min(1, this.trauma + 0.38);
        break;
      }
      case 'time_rewrite': {
        this.timeStopTimer = 3.8;
        this.enemyStunTimer = Math.max(this.enemyStunTimer, 4.2);
        this.spawnShockwave(this.playerPos.clone().add(new THREE.Vector3(0, 1.2, 0)), rad(32), accentHex, 0.85);
        this.spawnShockwave(this.playerPos.clone().add(new THREE.Vector3(0, 1.2, 0)), rad(22), 0xffffff, 0.58);
        this.spawnBurst(target, 32, accentHex, 12, 1.15, 0, 0.75);
        this.applyExplosionDamage(target, rad(14), dmg(58), 16, 'unlimited_void', true);
        this.sound.playRewind();
        this.trauma = Math.min(1, this.trauma + 0.42);
        break;
      }
      case 'thunder_storm': {
        for (let b = 0; b < 6; b++) {
          const offset = new THREE.Vector3((Math.random() - 0.5) * 14, 0, (Math.random() - 0.5) * 14);
          const strikePos = target.clone().add(offset);
          this.spawnLightningBolt(
            strikePos.clone().add(new THREE.Vector3((Math.random() - 0.5) * 4, 28, (Math.random() - 0.5) * 4)),
            strikePos,
            b % 2 === 0 ? 0xfef08a : accentHex,
          );
          this.spawnShockwave(strikePos, rad(6.5), 0x7dd3fc, 0.45);
          this.applyExplosionDamage(strikePos, rad(6.5), dmg(30), 16, 'lightning', true);
        }
        this.spawnBurst(target, 34, 0xe0f2fe, 15, 1.2, -6, 0.65);
        this.sound.playLightning(1.1);
        this.trauma = Math.min(1, this.trauma + 0.58);
        break;
      }
      case 'divine_barrier': {
        // Restore vitality + golden reflection shockwave knocking back everything
        this.playerHp = Math.min(this.playerMaxHp, this.playerHp + Math.round(24 * mult.damage));
        this.wardActive = true;
        this.spawnShockwave(this.playerPos.clone().add(new THREE.Vector3(0, 1.2, 0)), rad(16), accentHex, 0.65);
        this.spawnShockwave(this.playerPos.clone().add(new THREE.Vector3(0, 1.2, 0)), rad(11), 0xffffff, 0.44);
        this.spawnBurst(this.playerPos.clone().add(new THREE.Vector3(0, 1.4, 0)), 30, accentHex, 12, 1.05, -2, 0.65);
        this.applyExplosionDamage(this.playerPos, rad(12), dmg(48), 32, 'ward', true);
        this.sound.playWard();
        break;
      }
      case 'blink_swap': {
        const dest = this.playerPos.clone().addScaledVector(forward, 13.5);
        const clamped = clampToPlayableArea(dest.x, dest.z, 1.5);
        this.spawnBurst(this.playerPos.clone().add(new THREE.Vector3(0, 1.2, 0)), 22, accentHex, 10, 0.9, 0, 0.5);
        this.playerPos.set(clamped.x, getGroundHeight(clamped.x, clamped.z), clamped.z);
        this.spawnShockwave(this.playerPos.clone().add(new THREE.Vector3(0, 0.5, 0)), rad(11), accentHex, 0.52);
        this.spawnBurst(this.playerPos.clone().add(new THREE.Vector3(0, 1.2, 0)), 28, 0xffffff, 13, 1.1, -2, 0.55);
        this.applyExplosionDamage(this.playerPos, rad(9.5), dmg(56), 24, 'wind', true);
        this.sound.playDash();
        this.trauma = Math.min(1, this.trauma + 0.36);
        break;
      }
      case 'gravity_well': {
        this.castSingularity(Math.max(chargeRatio, 0.72));
        this.spawnShockwave(target, rad(13), accentHex, 0.65);
        this.spawnBurst(target, 28, accentHex, 11, 1.15, 0, 0.65);
        break;
      }
      case 'piercing_barrage': {
        const start = this.getStaffWorldTip();
        const dir = target.clone().sub(start).normalize();
        for (let i = 0; i < 7; i++) {
          const spread = new THREE.Vector3(
            (Math.random() - 0.5) * 0.22,
            (Math.random() - 0.5) * 0.14,
            (Math.random() - 0.5) * 0.22,
          );
          const shotDir = dir.clone().add(spread).normalize();
          const mesh = new THREE.Mesh(
            new THREE.OctahedronGeometry(0.45 + (i % 2) * 0.18, 1),
            new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? accentHex : 0xffffff }),
          );
          mesh.position.copy(start);
          this.scene.add(mesh);
          this.projectiles.push({
            mesh,
            pos: start.clone(),
            vel: shotDir.multiplyScalar(36 + i * 2),
            radius: 1.05,
            spellId: 'getsuga_tenshou',
            chargeRatio: Math.max(chargeRatio, 0.6),
            fromPlayer: true,
            life: 1.65,
            maxLife: 1.65,
            damage: dmg(24),
            knockback: 18,
            piercing: true,
            spinSpeed: 18,
          });
        }
        this.sound.playSlashWave();
        this.trauma = Math.min(1, this.trauma + 0.32);
        break;
      }
    }

    this.showComboBanner(`${ab.evolvedNameAr} · ${ab.originalName}`, accentStr, 150 * this.transformationPhase);
  }

  private endDomainEffect(): void {
    this.domainActive = false;
    this.domainKind = null;
    this.domainTimer = 0;
    this.domainIntroTimer = 0;
    this.fovKick = 0;
    this.voidRig = null;
    if (this.camera.fov !== this.baseFov) {
      this.camera.fov = this.baseFov;
      this.camera.updateProjectionMatrix();
    }
    if (this.domainGroup) {
      this.scene.remove(this.domainGroup);
      this.domainGroup = null;
    }
    if (this.shrineFugaPillar) {
      this.scene.remove(this.shrineFugaPillar);
      this.shrineFugaPillar = null;
    }
    this.shrineFugaTriggered = false;
    if (this.scene.fog instanceof THREE.FogExp2) {
      this.scene.fog.color.copy(this.savedFogColor);
      this.scene.fog.density = this.savedFogDensity;
    } else if (this.scene.fog instanceof THREE.Fog) {
      this.scene.fog.color.copy(this.savedFogColor);
    }
    if (this.savedBackground !== null) {
      this.scene.background = this.savedBackground;
      this.savedBackground = null;
    }
  }

  private castHollowPurple(chargeRatio: number): void {
    const start = this.getStaffWorldTip();
    const target = this.getAimTargetPoint(48);
    const dir = target.sub(start).normalize();
    const size = 1.45 + chargeRatio * 0.95;

    const group = new THREE.Group();
    const core = new THREE.Mesh(
      new THREE.IcosahedronGeometry(size * 0.85, 2),
      new THREE.MeshBasicMaterial({ color: 0x1e0533 }),
    );
    const shell = new THREE.Mesh(
      new THREE.IcosahedronGeometry(size * 1.12, 2),
      new THREE.MeshBasicMaterial({
        color: 0xa855f7,
        transparent: true,
        opacity: 0.62,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    const halo = new THREE.Mesh(
      new THREE.IcosahedronGeometry(size * 1.38, 2),
      new THREE.MeshBasicMaterial({
        color: 0xd8b4fe,
        transparent: true,
        opacity: 0.28,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    const ringA = new THREE.Mesh(
      new THREE.TorusGeometry(size * 1.48, 0.055, 8, 32),
      new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    const ringB = new THREE.Mesh(
      new THREE.TorusGeometry(size * 1.48, 0.055, 8, 32),
      new THREE.MeshBasicMaterial({
        color: 0xf43f5e,
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    ringB.rotation.y = Math.PI * 0.5;
    group.add(core, shell, halo, ringA, ringB);
    group.position.copy(start);
    this.scene.add(group);

    this.projectiles.push({
      mesh: group,
      pos: start,
      vel: dir.multiplyScalar(22 + chargeRatio * 8),
      radius: size * 1.25,
      spellId: 'hollow_purple',
      chargeRatio,
      fromPlayer: true,
      life: 2.8,
      maxLife: 2.8,
      damage: 85 + chargeRatio * 55,
      knockback: 32,
      piercing: true,
      spinSpeed: 8,
    });
    this.spawnBurst(start, 18, 0x38bdf8, 8, 0.9, -2, 0.45);
    this.spawnBurst(start, 18, 0xf43f5e, 8, 0.9, -2, 0.45);
    this.sound.playHollowPurple();
    this.showComboBanner('Hollow Purple!', '#c084fc', 220);
    this.trauma = Math.min(1, this.trauma + 0.55);
  }

  private castMalevolentShrine(): void {
    const clash = this.domainActive && this.domainKind === 'void';
    this.endDomainEffect();

    if (this.savedBackground === null) {
      this.savedBackground = this.scene.background;
    }
    this.scene.background = new THREE.Color(0x280409);

    const shrine = createShrineMonument();
    // Place Sukuna's horned skull-mouth shrine cleanly on the open foreground path ahead with zero tree/pillar obstruction
    const fwdX = -Math.sin(this.playerYaw);
    const fwdZ = -Math.cos(this.playerYaw);
    const sx = this.playerPos.x + fwdX * 10.5;
    const sz = this.playerPos.z + fwdZ * 10.5;
    this.shrineTargetY = getGroundHeight(sx, sz);
    shrine.position.set(sx, this.shrineTargetY - 3.6, sz);
    shrine.rotation.y = this.playerYaw;
    shrine.scale.setScalar(1.05);
    shrine.renderOrder = 2;
    this.scene.add(shrine);

    this.domainGroup = shrine;
    this.voidRig = null;
    this.domainActive = true;
    this.domainKind = 'shrine';
    this.domainTimer = 5.4;
    this.domainIntroTimer = this.domainIntroDuration;
    this.shrineSlashAccum = 0;
    this.shrineFugaTriggered = false;
    this.fovKick = 12;

    if (this.scene.fog instanceof THREE.FogExp2) {
      this.scene.fog.color.setHex(0x3a070f);
      this.scene.fog.density = 0.015;
    } else if (this.scene.fog instanceof THREE.Fog) {
      this.scene.fog.color.setHex(0x3a070f);
    }
    this.spawnShockwave(this.playerPos, 28, 0xdc2626, 0.85);
    this.spawnShockwave(new THREE.Vector3(sx, this.shrineTargetY + 0.2, sz), 22, 0x06b6d4, 0.72);
    this.sound.playDomainExpansion();
    this.showComboBanner(clash ? 'Domain Clash!' : 'Malevolent Shrine!', '#f87171', clash ? 650 : 280);
    if (clash) {
      this.applyExplosionDamage(this.playerPos, 26, 95, 32, 'malevolent_shrine', true);
    }
    this.trauma = Math.min(1, this.trauma + 0.82);
    this.hitstopTimer = 0.055;
  }

  private castUnlimitedVoid(): void {
    const clash = this.domainActive && this.domainKind === 'shrine';
    this.endDomainEffect();

    if (this.savedBackground === null) {
      this.savedBackground = this.scene.background;
    }
    this.scene.background = new THREE.Color(0x010207);

    const rig = createUnlimitedVoidDomain(this.glowTex);
    rig.group.position.set(this.playerPos.x, getGroundHeight(this.playerPos.x, this.playerPos.z) + 0.5, this.playerPos.z);
    rig.group.rotation.y = this.playerYaw;
    rig.group.scale.setScalar(0.55);
    this.scene.add(rig.group);

    this.domainGroup = rig.group;
    this.voidRig = rig;
    this.domainActive = true;
    this.domainKind = 'void';
    this.domainTimer = 5.4;
    this.domainIntroTimer = this.domainIntroDuration;
    this.enemyStunTimer = 5.4;
    this.domainTickAccum = 0;
    this.fovKick = 15;

    if (this.scene.fog instanceof THREE.FogExp2) {
      this.scene.fog.color.setHex(0x02050f);
      this.scene.fog.density = 0.022;
    } else if (this.scene.fog instanceof THREE.Fog) {
      this.scene.fog.color.setHex(0x02050f);
    }
    this.spawnShockwave(this.playerPos, 30, 0x93c5fd, 0.85);
    this.sound.playDomainExpansion();
    this.showComboBanner(clash ? 'Domain Clash!' : 'Unlimited Void!', '#93c5fd', clash ? 650 : 280);
    if (clash) {
      this.applyExplosionDamage(this.playerPos, 26, 95, 32, 'unlimited_void', true);
    }
    this.trauma = Math.min(1, this.trauma + 0.7);
    this.hitstopTimer = 0.055;
  }

  private castBajrangGun(chargeRatio: number): void {
    const target = this.getAimTargetPoint(38);
    target.y = getGroundHeight(target.x, target.z);

    const fist = createBajrangFist();
    const startY = target.y + 19 + chargeRatio * 5;
    fist.position.set(target.x, startY, target.z);
    fist.scale.setScalar(1.0 + chargeRatio * 0.35);
    this.scene.add(fist);

    const telegraph = new THREE.Mesh(
      new THREE.RingGeometry(4.5, 6.2, 32),
      new THREE.MeshBasicMaterial({
        color: 0xfde047,
        transparent: true,
        opacity: 0.78,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    telegraph.rotation.x = -Math.PI / 2;
    telegraph.position.set(target.x, target.y + 0.16, target.z);
    this.scene.add(telegraph);

    this.giantFists.push({
      group: fist,
      targetPos: target,
      y: startY,
      velY: -6,
      telegraph,
      impacted: false,
      life: 1.5,
    });
    this.sound.playFire(0.9);
    this.showComboBanner('Bajrang Gun!', '#f59e0b', 180);
  }

  private castJetGatling(): void {
    this.gatlingQueue = 14;
    this.gatlingTimer = 0;
    this.showComboBanner('Jet Gatling!', '#ef4444', 100);
  }

  private fireSingleGatlingPunch(): void {
    const forward = new THREE.Vector3(-Math.sin(this.playerYaw), -Math.sin(this.playerPitch) * 0.45, -Math.cos(this.playerYaw)).normalize();
    const right = new THREE.Vector3(Math.cos(this.playerYaw), 0, -Math.sin(this.playerYaw));
    const start = this.playerPos.clone().add(new THREE.Vector3(0, 1.55, 0)).addScaledVector(forward, 1.2);
    start.addScaledVector(right, (Math.random() - 0.5) * 2.2);
    start.y += (Math.random() - 0.5) * 1.1;

    const punch = new THREE.Mesh(
      new THREE.SphereGeometry(0.42, 10, 10),
      new THREE.MeshBasicMaterial({ color: Math.random() < 0.5 ? 0xf97316 : 0xfde047 }),
    );
    punch.scale.set(0.95, 0.95, 1.65);
    punch.position.copy(start);
    punch.lookAt(start.clone().add(forward));
    this.scene.add(punch);

    const spread = new THREE.Vector3((Math.random() - 0.5) * 0.14, (Math.random() - 0.5) * 0.09, (Math.random() - 0.5) * 0.14);
    const dir = forward.clone().add(spread).normalize();

    this.projectiles.push({
      mesh: punch,
      pos: start,
      vel: dir.multiplyScalar(32),
      radius: 0.65,
      spellId: 'jet_gatling',
      chargeRatio: 0.3,
      fromPlayer: true,
      life: 1.35,
      maxLife: 1.35,
      damage: 11,
      knockback: 11,
    });
    this.sound.playGatlingPunch();
  }

  private castKamehameha(chargeRatio: number): void {
    const length = 36;
    const radius = 0.78 + chargeRatio * 0.62;
    const dir = new THREE.Vector3(-Math.sin(this.playerYaw), -Math.sin(this.playerPitch) * 0.35, -Math.cos(this.playerYaw)).normalize();
    const origin = this.playerPos.clone().add(new THREE.Vector3(0, 1.55, 0)).addScaledVector(dir, 2.2);

    const group = new THREE.Group();
    const core = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.42, radius * 0.56, length, 16, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.92,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    core.rotation.x = Math.PI / 2;
    core.position.z = length * 0.5;
    const outer = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.92, radius * 1.15, length, 16, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0x0ea5e9,
        transparent: true,
        opacity: 0.55,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    outer.rotation.x = Math.PI / 2;
    outer.position.z = length * 0.5;
    const sphereTip = new THREE.Mesh(
      new THREE.SphereGeometry(radius * 0.74, 14, 12),
      new THREE.MeshBasicMaterial({
        color: 0x7dd3fc,
        transparent: true,
        opacity: 0.8,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    const tipCore = new THREE.Mesh(
      new THREE.SphereGeometry(radius * 0.42, 12, 10),
      new THREE.MeshBasicMaterial({ color: 0xf0f9ff }),
    );
    group.add(core, outer, sphereTip, tipCore);

    const rings: THREE.Mesh[] = [];
    for (let i = 0; i < 4; i++) {
      const r = new THREE.Mesh(
        new THREE.TorusGeometry(radius * 1.28, 0.09, 8, 28),
        new THREE.MeshBasicMaterial({
          color: 0x7dd3fc,
          transparent: true,
          opacity: 0.78,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      );
      r.position.z = 3 + i * 8.0;
      group.add(r);
      rings.push(r);
    }

    group.position.copy(origin);
    group.lookAt(origin.clone().add(dir));
    this.scene.add(group);

    this.beams.push({
      group,
      rings,
      dir,
      origin,
      life: 1.05,
      maxLife: 1.05,
      dmgAccum: 0,
    });
    this.sound.playKamehameha();
    this.showComboBanner('KAMEHAMEHA!', '#38bdf8', 190);
    this.trauma = Math.min(1, this.trauma + 0.58);
  }

  private castRasenshuriken(chargeRatio: number): void {
    const start = this.getStaffWorldTip();
    const target = this.getAimTargetPoint(44);
    const dir = target.sub(start).normalize();

    const group = new THREE.Group();
    const core = new THREE.Mesh(
      new THREE.SphereGeometry(0.68, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0xe0f2fe }),
    );
    group.add(core);
    for (let i = 0; i < 4; i++) {
      const blade = new THREE.Mesh(
        new THREE.BoxGeometry(2.6 + chargeRatio * 0.8, 0.08, 0.62),
        new THREE.MeshBasicMaterial({ color: 0x2dd4bf, transparent: true, opacity: 0.85 }),
      );
      blade.rotation.y = (i / 4) * Math.PI * 2;
      group.add(blade);
    }
    group.position.copy(start);
    this.scene.add(group);

    this.projectiles.push({
      mesh: group,
      pos: start,
      vel: dir.multiplyScalar(25),
      radius: 1.45,
      spellId: 'rasenshuriken',
      chargeRatio,
      fromPlayer: true,
      life: 2.5,
      maxLife: 2.5,
      damage: 48 + chargeRatio * 34,
      knockback: 22,
      spinSpeed: 22,
    });
    this.sound.playWind();
    this.showComboBanner('Rasenshuriken!', '#2dd4bf', 140);
  }

  private castGetsugaTenshou(chargeRatio: number): void {
    const start = this.playerPos.clone().add(new THREE.Vector3(0, 1.85, 0));
    const dir = new THREE.Vector3(-Math.sin(this.playerYaw), 0, -Math.cos(this.playerYaw)).normalize();
    start.addScaledVector(dir, 1.8);

    const group = new THREE.Group();
    const arc = new THREE.Mesh(
      new THREE.TorusGeometry(2.6 + chargeRatio * 0.9, 0.34, 8, 28, Math.PI * 0.88),
      new THREE.MeshBasicMaterial({ color: 0x0b0b0f }),
    );
    arc.rotation.z = -Math.PI * 0.44;
    const edge = new THREE.Mesh(
      new THREE.TorusGeometry(2.72 + chargeRatio * 0.9, 0.14, 8, 28, Math.PI * 0.88),
      new THREE.MeshBasicMaterial({ color: 0xfacc15 }),
    );
    edge.rotation.z = -Math.PI * 0.44;
    group.add(arc, edge);
    group.rotation.y = this.playerYaw + Math.PI / 2;
    group.position.copy(start);
    this.scene.add(group);

    this.projectiles.push({
      mesh: group,
      pos: start,
      vel: dir.multiplyScalar(28),
      radius: 2.6,
      spellId: 'getsuga_tenshou',
      chargeRatio,
      fromPlayer: true,
      life: 1.9,
      maxLife: 1.9,
      damage: 42 + chargeRatio * 28,
      knockback: 20,
      piercing: true,
    });
    this.sound.playSlashWave();
    this.showComboBanner('Getsuga Tenshou!', '#facc15', 140);
  }

  private castAmaterasu(chargeRatio: number): void {
    const target = this.getAimTargetPoint(42);
    const radius = 3.8 + chargeRatio * 2.2;
    this.addGroundPatch(target, radius, 'amaterasu', 12.0);
    this.applyExplosionDamage(target, radius, 26 + chargeRatio * 18, 8, 'amaterasu', true);
    this.spawnBurst(target, 22, 0x1e1b4b, 7, 1.1, 1.5, 0.72);
    this.spawnBurst(target, 12, 0x9333ea, 6, 0.9, 2.0, 0.65);
    this.spawnShockwave(target, radius * 1.4, 0x7c3aed, 0.48);
    this.sound.playFire(0.95);
    if (this.detectSurfaceAt(target) === 'ice') {
      const combo = resolveElementalCombo('amaterasu', 'ice');
      if (combo) this.triggerCombo(combo.name, combo.color, combo.bonusScore, target);
    }
    this.showComboBanner('Amaterasu!', '#a855f7', 120);
  }

  private castLightning(chargeRatio: number): void {
    const impact = computeSpellImpact('lightning', chargeRatio);
    const start = this.getStaffWorldTip();
    const target = this.getAimTargetPoint(44);
    this.spawnLightningBolt(start, target, chargeRatio > 0.5 ? 0xf0f9ff : 0x7dd3fc);
    this.sound.playLightning(chargeRatio);
    this.trauma = Math.min(1, this.trauma + 0.16 + chargeRatio * 0.16);
    this.spawnBurst(target, 16, 0x7dd3fc, 9.5, 0.7, -4, 0.35);
    this.applyExplosionDamage(target, impact.radius, impact.damage, impact.knockback, 'lightning', true);

    // Check water/ice conductivity combo
    const surface = this.detectSurfaceAt(target);
    const combo = resolveElementalCombo('lightning', surface, this.isNearBlackHole(target));
    if (combo) {
      this.triggerCombo(combo.name, combo.color, combo.bonusScore, target);
      for (let i = 0; i < 3; i++) {
        const arcEnd = target.clone().add(new THREE.Vector3((Math.random() - 0.5) * 9, 0.5, (Math.random() - 0.5) * 9));
        this.spawnLightningBolt(target, arcEnd, 0xe0f2fe);
      }
      this.applyExplosionDamage(target, 8.5, 22, 10, 'lightning', true);
    }
  }

  private spawnLightningBolt(start: THREE.Vector3, end: THREE.Vector3, colorHex: number): void {
    const pts: THREE.Vector3[] = [];
    const segments = 12;
    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const p = start.clone().lerp(end, t);
      if (i > 0 && i < segments) {
        const amp = Math.sin(t * Math.PI) * 1.15;
        p.x += (Math.random() - 0.5) * amp;
        p.y += (Math.random() - 0.5) * amp;
        p.z += (Math.random() - 0.5) * amp;
      }
      pts.push(p);
    }
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    const mat = new THREE.LineBasicMaterial({ color: colorHex, transparent: true, opacity: 1 });
    const line = new THREE.Line(geo, mat);
    this.scene.add(line);
    this.lightningBolts.push({ line, life: 0.24 });
  }

  private castFireball(chargeRatio: number): void {
    const impact = computeSpellImpact('fire', chargeRatio);
    const start = this.getStaffWorldTip();
    const target = this.getAimTargetPoint(52);
    const dir = target.sub(start).normalize();

    const orb = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.32 * impact.scale, 1),
      new THREE.MeshBasicMaterial({ color: chargeRatio > 0.65 ? 0xfef08a : 0xfb923c }),
    );
    const shell = new THREE.Mesh(
      new THREE.SphereGeometry(0.46 * impact.scale, 12, 10),
      new THREE.MeshBasicMaterial({ color: 0xea580c, transparent: true, opacity: 0.45 }),
    );
    orb.add(shell);
    orb.position.copy(start);
    this.scene.add(orb);

    this.projectiles.push({
      mesh: orb,
      pos: start.clone(),
      vel: dir.multiplyScalar(25 - chargeRatio * 5),
      radius: 0.45 * impact.scale,
      spellId: 'fire',
      chargeRatio,
      fromPlayer: true,
      life: 3.5,
      maxLife: 3.5,
      damage: impact.damage,
      knockback: impact.knockback,
    });
    this.sound.playFire(chargeRatio);
  }

  private castStoneSpell(chargeRatio: number): void {
    if (chargeRatio < 0.35) {
      this.castQuickWallOfStone();
      return;
    }
    const impact = computeSpellImpact('stone', chargeRatio);
    const start = this.getStaffWorldTip();
    const target = this.getAimTargetPoint(48);
    const dir = target.sub(start).normalize();
    const boulder = new THREE.Mesh(new THREE.DodecahedronGeometry(0.75 * (0.7 + chargeRatio * 0.6), 0), this.stoneMat);
    boulder.castShadow = true;
    boulder.position.copy(start);
    this.scene.add(boulder);

    this.projectiles.push({
      mesh: boulder,
      pos: start.clone(),
      vel: dir.multiplyScalar(21),
      radius: 0.85,
      spellId: 'stone',
      chargeRatio,
      fromPlayer: true,
      life: 3.5,
      maxLife: 3.5,
      damage: impact.damage,
      knockback: impact.knockback,
    });
    this.sound.playStone();
  }

  private castQuickWallOfStone(): void {
    if (this.quickWallCooldown > 0) return;
    this.quickWallCooldown = 1.4;
    const forward = new THREE.Vector3(-Math.sin(this.playerYaw), 0, -Math.cos(this.playerYaw));
    const right = new THREE.Vector3(Math.cos(this.playerYaw), 0, -Math.sin(this.playerYaw));
    const center = this.playerPos.clone().addScaledVector(forward, 4.4);
    const gy = getGroundHeight(center.x, center.z);
    for (let i = -2; i <= 2; i++) {
      const bx = center.x + right.x * i * 1.15;
      const bz = center.z + right.z * i * 1.15;
      const h = i === 0 ? 2.8 : Math.abs(i) === 1 ? 2.4 : 1.9;
      this.addDestructibleBlock(bx, gy + h * 0.5, bz, 1.1, h, 0.85, this.stoneMat, this.playerYaw, true);
    }
    this.spawnBurst(center, 14, 0xc2a67d, 5, 0.9, -12, 0.5);
    this.trauma = Math.min(1, this.trauma + 0.22);
    this.sound.playStone();
  }

  private castQuickExplosion(): void {
    if (this.explosionCooldown > 0) return;
    this.explosionCooldown = 1.2;
    const target = this.getAimTargetPoint(38);
    this.spawnShockwave(target, 7.8, 0xfb923c, 0.48);
    this.spawnBurst(target, 28, 0xfde047, 13, 1.15, -6, 0.65);
    this.spawnBurst(target, 16, 0xea580c, 8.5, 1.4, -2, 0.85);
    this.addGroundPatch(target, 3.6, 'fire', 9);
    this.applyExplosionDamage(target, 7.5, 36, 18, 'fire', true);
    this.trauma = Math.min(1, this.trauma + 0.48);
    this.hitstopTimer = 0.045;
    this.sound.playExplosion(1.1);
  }

  private castCleave(chargeRatio: number): void {
    const impact = computeSpellImpact('cleave', chargeRatio);
    const start = this.playerPos.clone().add(new THREE.Vector3(0, 1.5, 0));
    const forward = new THREE.Vector3(-Math.sin(this.playerYaw), 0, -Math.cos(this.playerYaw));
    const slashPos = start.clone().addScaledVector(forward, 5.2);

    // Razor-thin luminous crimson-gold energy slash arc
    const arcGeo = new THREE.RingGeometry(1.4, 3.2 + chargeRatio * 2.2, 24, 1, -0.95, 1.9);
    const arcMesh = new THREE.Mesh(
      arcGeo,
      new THREE.MeshBasicMaterial({
        color: chargeRatio > 0.5 ? 0xfecaca : 0xf87171,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.95,
      }),
    );
    arcMesh.position.copy(slashPos);
    arcMesh.rotation.set(Math.PI / 2 - 0.18 + (Math.random() - 0.5) * 0.55, this.playerYaw - Math.PI / 2, 0);
    this.scene.add(arcMesh);
    this.shockwaves.push({ mesh: arcMesh, pos: slashPos, life: 0.28, maxLife: 0.28, maxRadius: 4 });

    this.sound.playCleave();
    this.trauma = Math.min(1, this.trauma + 0.24);
    this.hitstopTimer = 0.038;
    this.spawnBurst(slashPos, 18, 0xfca5a5, 11, 0.7, -3, 0.42);
    this.applyExplosionDamage(slashPos, impact.radius, impact.damage, impact.knockback, 'cleave', true);
  }

  private castFrostStream(dt: number): void {
    if (this.cooldowns.frost > 0) return;
    this.cooldowns.frost = 0.09;
    const start = this.getStaffWorldTip();
    const target = this.getAimTargetPoint(30);
    const dir = target.sub(start).normalize();

    for (let i = 0; i < 3; i++) {
      this.spawnParticle(
        start.x,
        start.y,
        start.z,
        dir.x * (18 + Math.random() * 8) + (Math.random() - 0.5) * 2.2,
        dir.y * (18 + Math.random() * 8) + (Math.random() - 0.5) * 1.5,
        dir.z * (18 + Math.random() * 8) + (Math.random() - 0.5) * 2.2,
        i === 0 ? 0xcffafe : 0x67e8f9,
        0.55,
        0.85,
        -2.5,
      );
    }

    const groundTarget = this.getAimTargetPoint(26);
    if (Math.random() < 0.35) this.sound.playFrost();

    // Freeze pond water solid!
    if (getPondFactor(groundTarget.x, groundTarget.z) > 0.05) {
      this.freezePond();
    }

    // Check Frost + Fire = Steam Blast combo
    const surface = this.detectSurfaceAt(groundTarget);
    if (surface === 'fire') {
      const combo = resolveElementalCombo('frost', 'fire');
      if (combo) {
        this.triggerCombo(combo.name, combo.color, combo.bonusScore, groundTarget);
        this.spawnBurst(groundTarget, 24, 0xf1f5f9, 10, 1.5, 2.8, 0.85);
        this.spawnShockwave(groundTarget, 6.2, 0xe2e8f0, 0.4);
        this.applyExplosionDamage(groundTarget, 6.0, 28, 12, 'frost', true);
      }
      // Extinguish nearby fires
      this.groundPatches = this.groundPatches.filter((gp) => {
        if (gp.kind === 'fire' && gp.pos.distanceTo(groundTarget) < 5.2) {
          this.scene.remove(gp.mesh);
          return false;
        }
        return true;
      });
    } else if (dt > 0 && Math.random() < 0.25) {
      this.addGroundPatch(groundTarget, 2.6, 'ice', 12);
    }

    // Freeze & slow enemy
    if (this.enemyHp > 0 && this.enemyPos.distanceTo(groundTarget) < 4.5) {
      this.enemySlowTimer = 3.2;
      this.damageEnemy(Math.round(4 + chargeBias(this.chargeSeconds) * 2));
    }

    // Frost tint on nearby blocks
    this.blocks.forEach((b) => {
      if (b.pos.distanceTo(groundTarget) < 3.6) {
        b.frozen = true;
        (b.mesh.material as THREE.MeshStandardMaterial).color.setHex(0xa5f3fc);
      }
    });
  }

  private freezePond(): void {
    this.waterFrozen = true;
    this.waterFreezeTimer = 20;
    const mat = this.waterMesh.material as THREE.MeshStandardMaterial;
    mat.color.setHex(0xbdeeff);
    mat.roughness = 0.08;
    mat.opacity = 0.94;
    this.showComboBanner('Pond Frozen', '#67e8f9', 80);
  }

  private castWindGust(chargeRatio: number): void {
    const impact = computeSpellImpact('wind', chargeRatio);
    const origin = this.playerPos.clone().add(new THREE.Vector3(0, 1.3, 0));
    const forward = new THREE.Vector3(-Math.sin(this.playerYaw), 0, -Math.cos(this.playerYaw));
    const gustCenter = origin.clone().addScaledVector(forward, 5.5);

    this.spawnShockwave(gustCenter, impact.radius, 0xa7f3d0, 0.42);
    this.spawnBurst(gustCenter, 18, 0xd1fae5, 11, 0.75, 0.5, 0.55);
    this.sound.playWind();

    // Push destructible rubble away dramatically
    this.blocks.forEach((b) => {
      const dist = b.pos.distanceTo(gustCenter);
      if (dist < impact.radius) {
        if (b.intact && b.pos.distanceTo(origin) < 12) {
          b.intact = false;
          this.score += 15;
        }
        if (!b.intact) {
          const push = b.pos.clone().sub(origin).normalize();
          b.vel.addScaledVector(push, impact.knockback * 0.95);
          b.vel.y += 4.5 + chargeRatio * 5;
          b.angVel.set((Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6);
        }
      }
    });

    // Check Wind + Fire = FIRE TORNADO combo!
    const nearFire = this.groundPatches.find((gp) => gp.kind === 'fire' && gp.pos.distanceTo(gustCenter) < 9.5);
    if (nearFire) {
      const combo = resolveElementalCombo('wind', 'fire');
      if (combo) {
        this.triggerCombo(combo.name, combo.color, combo.bonusScore, nearFire.pos);
        this.spawnFireTornado(nearFire.pos, forward);
      }
    }

    // Knock back enemy
    if (this.enemyHp > 0 && this.enemyPos.distanceTo(gustCenter) < impact.radius + 1.5) {
      this.enemyVel.addScaledVector(forward, impact.knockback * 0.85);
      this.enemyVel.y += 5;
      this.damageEnemy(impact.damage);
    }
  }

  private spawnFireTornado(pos: THREE.Vector3, dir: THREE.Vector3): void {
    const group = new THREE.Group();
    for (let i = 0; i < 6; i++) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.65 + i * 0.38, 0.22, 6, 14),
        new THREE.MeshBasicMaterial({
          color: i % 2 === 0 ? 0xfb923c : 0xfde047,
          transparent: true,
          opacity: 0.72,
        }),
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.6 + i * 0.95;
      group.add(ring);
    }
    group.position.copy(pos);
    this.scene.add(group);
    this.tornadoes.push({
      group,
      pos: pos.clone(),
      vel: dir.clone().setY(0).normalize().multiplyScalar(5.5),
      life: 6.5,
      radius: 4.5,
    });
  }

  private castSingularity(chargeRatio: number): void {
    const target = this.getAimTargetPoint(36);
    target.y = Math.max(getGroundHeight(target.x, target.z) + 2.8, target.y + 1.6);

    const group = new THREE.Group();
    const core = new THREE.Mesh(
      new THREE.SphereGeometry(0.75 + chargeRatio * 0.5, 18, 16),
      new THREE.MeshBasicMaterial({ color: 0x090412 }),
    );
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1.45 + chargeRatio * 0.8, 0.14, 10, 28),
      new THREE.MeshBasicMaterial({ color: 0xc084fc }),
    );
    ring.rotation.x = Math.PI / 2.6;
    const halo = new THREE.Mesh(
      new THREE.SphereGeometry(1.6 + chargeRatio * 0.9, 14, 12),
      new THREE.MeshBasicMaterial({
        color: 0x9333ea,
        transparent: true,
        opacity: 0.28,
        depthWrite: false,
      }),
    );
    group.add(core, ring, halo);
    group.position.copy(target);
    this.scene.add(group);

    this.blackHoles.push({
      group,
      core,
      ring,
      pos: target,
      life: 4.2,
      maxLife: 4.2,
      radius: 12 + chargeRatio * 5,
      chargeRatio,
      fromPlayer: true,
      supernovaBoost: false,
    });
    this.sound.playSingularity();
    this.trauma = Math.min(1, this.trauma + 0.28);
  }

  private triggerRewindPulse(): void {
    this.rewindActive = true;
    this.rewindTimer = 1.65;
    this.sound.playRewind();
    this.spawnShockwave(this.playerPos.clone().add(new THREE.Vector3(0, 1, 0)), 32, 0xfcd34d, 0.72);
    this.showComboBanner('Time Rewound', '#fcd34d', 60);
    // Extinguish fires and unfreeze pond during rewind
    this.groundPatches.forEach((gp) => this.scene.remove(gp.mesh));
    this.groundPatches = [];
    this.waterFrozen = false;
    (this.waterMesh.material as THREE.MeshStandardMaterial).color.setHex(0x3b86b8);
    (this.waterMesh.material as THREE.MeshStandardMaterial).opacity = 0.84;
  }

  private spawnShockwave(pos: THREE.Vector3, maxRadius: number, colorHex: number, maxLife = 0.45): void {
    const mesh = new THREE.Mesh(
      new THREE.RingGeometry(0.65, 1.0, 28),
      new THREE.MeshBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity: 0.9,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(pos.x, Math.max(getGroundHeight(pos.x, pos.z) + 0.16, pos.y), pos.z);
    this.scene.add(mesh);
    this.shockwaves.push({ mesh, pos: mesh.position.clone(), life: maxLife, maxLife, maxRadius });
  }

  private addGroundPatch(pos: THREE.Vector3, radius: number, kind: 'fire' | 'ice' | 'amaterasu', maxLife: number): void {
    if (this.groundPatches.length > 26) {
      const oldest = this.groundPatches.shift()!;
      this.scene.remove(oldest.mesh);
    }
    const y = getGroundHeight(pos.x, pos.z) + 0.08;
    const mat = new THREE.MeshBasicMaterial({
      color: kind === 'fire' ? 0xf97316 : kind === 'ice' ? 0x7dd3fc : 0x090514,
      transparent: true,
      opacity: kind === 'fire' ? 0.56 : kind === 'ice' ? 0.62 : 0.88,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(new THREE.CircleGeometry(radius, 18), mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(pos.x, y, pos.z);
    this.scene.add(mesh);
    this.groundPatches.push({ mesh, pos: mesh.position.clone(), radius, kind, life: maxLife, maxLife });
  }

  private detectSurfaceAt(pos: THREE.Vector3): SurfaceElement {
    if (getPondFactor(pos.x, pos.z) > 0.1) return this.waterFrozen ? 'ice' : 'water';
    for (const gp of this.groundPatches) {
      if (gp.pos.distanceTo(pos) <= gp.radius + 1.2) {
        return gp.kind === 'amaterasu' ? 'fire' : gp.kind;
      }
    }
    return 'none';
  }

  private isNearBlackHole(pos: THREE.Vector3): boolean {
    return this.blackHoles.some((bh) => bh.pos.distanceTo(pos) < 5.5);
  }

  private triggerCombo(name: string, color: string, bonus: number, pos: THREE.Vector3): void {
    this.showComboBanner(name, color, bonus);
    this.sound.playCombo();
    this.spawnBurst(pos, 22, new THREE.Color(color).getHex(), 11, 1.2, -3, 0.7);
  }

  private showComboBanner(label: string, _color: string, bonusScore: number): void {
    this.comboLabel = label;
    this.comboDisplayTimer = 2.6;
    this.comboCount++;
    this.score += bonusScore;
    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      try {
        window.localStorage.setItem(BEST_SCORE_STORAGE_KEY, String(this.bestScore));
      } catch {
        // Ignore storage quota issues
      }
    }
  }

  private applyExplosionDamage(
    center: THREE.Vector3,
    radius: number,
    damage: number,
    knockback: number,
    spellId: SpellId | string,
    fromPlayer: boolean,
  ): void {
    // 1. Destructible masonry & crate blocks
    let shatteredNow = 0;
    this.blocks.forEach((b) => {
      const dist = b.pos.distanceTo(center);
      if (dist <= radius + b.radius) {
        if (b.intact) {
          b.intact = false;
          shatteredNow++;
          this.score += 20;
          this.spawnDestructionDebris(b.pos, b.baseColor.getHex(), 8, 14);
        }
        const dir = b.pos.clone().sub(center).normalize();
        const falloff = Math.max(0.25, 1 - dist / (radius + b.radius + 1));
        b.vel.addScaledVector(dir, knockback * falloff * (0.7 + Math.random() * 0.55));
        b.vel.y += 4.5 + falloff * 7.5;
        b.angVel.set(
          (Math.random() - 0.5) * 9,
          (Math.random() - 0.5) * 9,
          (Math.random() - 0.5) * 9,
        );
        if (spellId === 'fire') {
          b.scorched = true;
          (b.mesh.material as THREE.MeshStandardMaterial).color.setHex(0x4b423c);
        }
        if (b.frozen && (spellId === 'cleave' || spellId === 'stone')) {
          this.spawnBurst(b.pos, 10, 0x67e8f9, 10, 0.85, -11, 0.5);
          this.spawnDestructionDebris(b.pos, 0x67e8f9, 9, 15);
        }
      }
    });
    if (shatteredNow >= 3) {
      this.spawnShockwave(center, Math.min(20, radius * 1.15), 0xfde68a, 0.42);
      this.triggerScreenFlash('#fde68a');
    }
    if (shatteredNow > 0 && this.score > this.bestScore) {
      this.bestScore = this.score;
    }

    // 2. Enemy damage & knockback
    if (fromPlayer && this.enemyHp > 0) {
      const enemyCenter = this.enemyPos.clone().add(new THREE.Vector3(0, this.mode === 'boss' ? 3.5 : 1.2, 0));
      const enemyRadius = this.mode === 'boss' ? 3.2 : 1.4;
      const dist = enemyCenter.distanceTo(center);
      if (dist <= radius + enemyRadius) {
        if (this.enemyWardTimer > 0 && this.mode !== 'boss') {
          this.sound.playWard();
          this.spawnBurst(enemyCenter, 10, 0xfde047, 7, 0.7, -3, 0.3);
        } else {
          this.damageEnemy(damage);
          const dir = enemyCenter.sub(center).setY(0).normalize();
          this.enemyVel.addScaledVector(dir, knockback * (this.mode === 'boss' ? 0.25 : 0.72));
        }
      }
    }

    // 2b. Destructible cursed monsters damage & knockback
    if (fromPlayer) {
      this.monsters.forEach((m) => {
        if (!m.alive) return;
        const mCenter = m.pos.clone().add(new THREE.Vector3(0, m.rig.variant === 'brute' ? 2.0 : 1.65, 0));
        const dist = mCenter.distanceTo(center);
        if (dist <= radius + m.radius) {
          const dir = mCenter.clone().sub(center).setY(0.25).normalize();
          this.damageMonster(m, damage, dir, knockback * 0.55);
        }
      });
    }

    // 3. Player hurt check (for enemy spells only)
    if (!fromPlayer && this.state === 'playing') {
      const dist = this.playerPos.clone().add(new THREE.Vector3(0, 1.1, 0)).distanceTo(center);
      if (dist <= radius + 0.9) {
        if (this.wardActive) {
          this.sound.playWard();
          this.showComboBanner('Parried!', '#fde047', 120);
          this.spawnBurst(this.playerPos.clone().add(new THREE.Vector3(0, 1.2, 0)), 14, 0xfde68a, 9, 0.85, -3, 0.4);
        } else {
          this.damagePlayer(damage);
        }
      }
    }
  }

  private damageEnemy(amount: number): void {
    if (amount <= 0 || this.enemyHp <= 0) return;
    this.enemyHp = Math.max(0, this.enemyHp - amount);
    this.enemyHitFlash = 0.08;
    this.score += amount * 4;
    if (this.mode === 'boss') {
      this.enemyPhase = getBossPhase(this.enemyHp, this.enemyMaxHp);
    }
    if (this.score > this.bestScore) {
      this.bestScore = this.score;
    }

    if (this.enemyHp <= 0) {
      if (this.mode === 'sandbox') {
        this.enemyHp = this.enemyMaxHp;
        this.showComboBanner('Sparring KO!', '#fde047', 300);
        this.spawnBurst(this.enemyPos.clone().add(new THREE.Vector3(0, 1.5, 0)), 24, 0xc084fc, 11, 1.1, -6, 0.65);
      } else {
        this.finishRun('victory');
      }
    }
  }

  private damagePlayer(amount: number): void {
    if (this.mode === 'sandbox') return; // Cozy sandbox stays safe
    this.playerHp = Math.max(0, this.playerHp - amount);
    this.damageTaken += amount;
    this.hitFlashTimer = 0.14;
    this.trauma = Math.min(1, this.trauma + 0.45);
    this.sound.playHurt();
    if (this.playerHp <= 0) {
      this.finishRun('defeat');
    }
  }

  private finishRun(outcome: OutcomeType): void {
    this.outcome = outcome;
    this.state = 'gameover';
    document.exitPointerLock?.();
    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      try {
        window.localStorage.setItem(BEST_SCORE_STORAGE_KEY, String(this.bestScore));
      } catch {
        // Ignore storage error
      }
    }
    this.syncBodyState();
    this.callbacks.onRunEnd({
      outcome,
      mode: this.mode,
      score: Math.round(this.score),
      bestScore: Math.round(this.bestScore),
      elapsedSeconds: this.runElapsed,
      damageTaken: Math.round(this.damageTaken),
      destroyedBlocks: this.blocks.filter((b) => !b.intact).length,
      enemyHpRemaining: Math.round(this.enemyHp),
      enemyMaxHp: Math.round(this.enemyMaxHp),
    });
    this.emitHud();
  }

  private startLoop(): void {
    this.tick();
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (gl && typeof gl.fenceSync === 'function') {
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (this.disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          this.frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          this.frameId = window.setTimeout(cb, 80);
        }
      };
      this.frameId = window.setTimeout(poll, 5);
    } else {
      this.frameId = window.setTimeout(cb, 80);
    }
  }

  private tick = (): void => {
    if (this.disposed) return;

    const now = performance.now();
    const rawDt = Math.max(0.001, (now - this.lastTime) / 1000);
    this.lastTime = now;
    const dt = Math.min(rawDt, 0.05);
    this.fpsSamples = this.fpsSamples * 0.9 + (1 / rawDt) * 0.1;

    this.elapsed += dt;
    this.updateAmbientWorld(dt);

    if (this.state === 'title') {
      this.updateTitleCamera();
    } else if (this.state === 'playing' && !this.spellbookOpen) {
      if (this.hitstopTimer > 0) {
        this.hitstopTimer = Math.max(0, this.hitstopTimer - dt);
      } else {
        this.runElapsed += dt;
        this.updateCooldowns(dt);
        this.updatePlayer(dt);
        this.updateEnemyAI(dt);
        this.updateProjectiles(dt);
        this.updateBlocks(dt);
        this.updateBlackHoles(dt);
        this.updateTornadoes(dt);
        this.updateGroundPatches(dt);
        this.updateMonsters(dt);
        this.updateShatterShards(dt);
        this.updateAnimePowers(dt);
        this.updateVisualEffects(dt);
        this.updateGameplayCamera(dt);
      }
      this.updateParticles(dt);
      this.hudEmitAccum += dt;
      if (this.hudEmitAccum >= 0.08) {
        this.hudEmitAccum = 0;
        this.emitHud();
      }
    }

    // Apply decaying trauma^2 camera shake
    if (this.trauma > 0) {
      this.trauma = Math.max(0, this.trauma - dt * 1.9);
      const shake = this.trauma * this.trauma;
      this.camera.rotation.z += (Math.random() - 0.5) * shake * 0.09;
      this.camera.position.x += (Math.random() - 0.5) * shake * 0.35;
      this.camera.position.y += (Math.random() - 0.5) * shake * 0.25;
    }

    this.renderer.render(this.scene, this.camera);

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  private updateAmbientWorld(dt: number): void {
    // Gentle cloud drift
    this.cloudGroup.children.forEach((c, idx) => {
      c.position.x += dt * (0.45 + idx * 0.12);
      if (c.position.x > 140) c.position.x = -140;
    });

    // Scroll sparkling canal water foam & ripples gently
    if (this.canalRiverTex) {
      this.canalRiverTex.offset.x = (this.canalRiverTex.offset.x + dt * 0.08) % 1;
    }

    // Gentle sunlit golden pollen drift
    const pos = this.pollenPoints.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      let y = pos.getY(i) + Math.sin(this.elapsed * 1.1 + i) * dt * 0.28;
      let x = pos.getX(i) + dt * 0.35;
      if (x > 34) x = -34;
      if (y > 11) y = 1.0;
      if (y < 0.6) y = 9.0;
      pos.setXY(i, x, y);
    }
    pos.needsUpdate = true;

    // Animate glowing stone circle runes slowly
    if (this.runeRingGroup) {
      this.runeRingGroup.rotation.y += dt * 0.28;
      if (this.runeRingGroup.children[2]) {
        this.runeRingGroup.children[2].rotation.z -= dt * 0.85;
        this.runeRingGroup.children[2].position.y = 2.05 + Math.sin(this.elapsed * 1.9) * 0.18;
      }
    }

    // Subtle hero staff bob & glow pulse on Title screen
    if (this.state === 'title') {
      const bob = Math.sin(this.elapsed * 1.8) * 0.05;
      this.playerRig.body.position.y = bob;
      this.playerRig.staffGlow.rotation.y += dt * 1.8;
      this.rivalRig.body.position.y = Math.sin(this.elapsed * 1.6 + 1.2) * 0.04;
      this.rivalRig.staffGlow.rotation.y -= dt * 1.4;
    }
  }

  private updateTitleCamera(): void {
    // Subtle living cinematic sway framing the sunny meadow, turquoise canal, stone bridge & gable houses
    const swayX = Math.sin(this.elapsed * 0.32) * 0.45;
    const swayY = Math.cos(this.elapsed * 0.26) * 0.14;
    this.camera.position.set(0.2 + swayX, 3.2 + swayY, 17.5);
    this.camera.lookAt(0.8 + swayX * 0.4, 3.1, -14.0);
  }

  private updateCooldowns(dt: number): void {
    (Object.keys(this.cooldowns) as SpellId[]).forEach((k) => {
      if (this.cooldowns[k] > 0) this.cooldowns[k] = Math.max(0, this.cooldowns[k] - dt);
    });
    if (this.smallMagicCooldown > 0) this.smallMagicCooldown = Math.max(0, this.smallMagicCooldown - dt);
    if (this.omnigodCooldown > 0) this.omnigodCooldown = Math.max(0, this.omnigodCooldown - dt);
    if (this.timeStopTimer > 0) this.timeStopTimer = Math.max(0, this.timeStopTimer - dt);
    if (this.playerStaffKick > 0) this.playerStaffKick = Math.max(0, this.playerStaffKick - dt * 2.4);
    if (this.quickWallCooldown > 0) this.quickWallCooldown = Math.max(0, this.quickWallCooldown - dt);
    if (this.explosionCooldown > 0) this.explosionCooldown = Math.max(0, this.explosionCooldown - dt);
    if (this.dashCooldown > 0) this.dashCooldown = Math.max(0, this.dashCooldown - dt);
    if (this.dashTimer > 0) this.dashTimer = Math.max(0, this.dashTimer - dt);
    if (this.comboDisplayTimer > 0) this.comboDisplayTimer = Math.max(0, this.comboDisplayTimer - dt);
    if (this.hitFlashTimer > 0) this.hitFlashTimer = Math.max(0, this.hitFlashTimer - dt);
    if (this.waterFreezeTimer > 0) {
      this.waterFreezeTimer -= dt;
      if (this.waterFreezeTimer <= 0) {
        this.waterFrozen = false;
        (this.waterMesh.material as THREE.MeshStandardMaterial).color.setHex(0x2fb3e8);
        (this.waterMesh.material as THREE.MeshStandardMaterial).opacity = 0.88;
      }
    }
    if (this.rewindActive) {
      this.rewindTimer -= dt;
      if (this.rewindTimer <= 0) this.rewindActive = false;
    }
  }

  private updatePlayer(dt: number): void {
    // Handle hold-to-charge & hold-to-stream spells
    if (this.mouseLeftDown && !this.cursorUnlocked) {
      if (this.deck === 'smallmagic') {
        this.chargeSeconds += dt;
        const ratio = Math.min(1, this.chargeSeconds / 0.85);
        const sp = SMALL_MAGIC_MAP[this.smallMagicRibbon[this.activeSmallMagicIndex]];
        this.chargeOrb.visible = true;
        this.chargeOrb.scale.setScalar(0.8 + ratio * 2.2);
        (this.chargeOrb.material as THREE.MeshBasicMaterial).color.set(sp?.color ?? '#a855f7');
        this.chargeOrb.rotation.y += dt * 6;
        this.playerRig.rightArm.rotation.x = -1.0 - ratio * 0.5;
      } else if (this.deck === 'omnigod') {
        this.chargeSeconds += dt;
        const ratio = Math.min(1, this.chargeSeconds / 0.9);
        const ab = getOmnigodAbilityById(this.omnigodLoadout[this.activeOmnigodIndex]);
        const u = UNIVERSES.find((item) => item.id === ab.universe);
        this.chargeOrb.visible = true;
        this.chargeOrb.scale.setScalar(0.85 + ratio * 2.4);
        (this.chargeOrb.material as THREE.MeshBasicMaterial).color.set(u?.accent ?? '#fde047');
        this.chargeOrb.rotation.y += dt * 7;
        this.playerRig.rightArm.rotation.x = -1.05 - ratio * 0.55;
      } else {
        const spell = SPELL_MAP[this.activeSpell];
        if (spell.isHoldStream) {
          this.castFrostStream(dt);
        } else if (!spell.isDefensive && spell.id !== 'rewind') {
          this.chargeSeconds += dt;
          const ratio = getChargeRatio(this.chargeSeconds, spell.maxChargeTime);
          this.chargeOrb.visible = true;
          const sc = 0.7 + ratio * 2.1;
          this.chargeOrb.scale.setScalar(sc);
          (this.chargeOrb.material as THREE.MeshBasicMaterial).color.set(spell.color);
          this.chargeOrb.rotation.y += dt * 5;
          this.playerRig.rightArm.rotation.x = -0.95 - ratio * 0.45;
        }
      }
    } else {
      this.chargeOrb.visible = false;
    }

    // Ward bubble visibility & spin
    this.playerRig.wardMesh.visible = this.wardActive;
    if (this.wardActive) {
      this.playerRig.wardMesh.rotation.y += dt * 1.6;
    }

    // Keyboard rotation option (ArrowLeft/Right optional strafe) + WASD relative to facing
    _camForward.set(-Math.sin(this.playerYaw), 0, -Math.cos(this.playerYaw));
    _camRight.set(Math.cos(this.playerYaw), 0, -Math.sin(this.playerYaw));

    _vec3A.set(0, 0, 0);
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) _vec3A.add(_camForward);
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) _vec3A.sub(_camForward);
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) _vec3A.add(_camRight);
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) _vec3A.sub(_camRight);

    const sprinting = this.keys.has('ShiftLeft') || this.keys.has('ShiftRight');
    const phaseBoost = 1 + (this.transformationPhase - 1) * 0.1;
    const moveSpeed = (sprinting ? 12.2 : 7.8) * phaseBoost;

    if (this.dashTimer <= 0) {
      if (_vec3A.lengthSq() > 0.001) {
        _vec3A.normalize();
        const accel = this.playerOnGround ? 14 : 6;
        this.playerVel.x = THREE.MathUtils.lerp(this.playerVel.x, _vec3A.x * moveSpeed, 1 - Math.exp(-accel * dt));
        this.playerVel.z = THREE.MathUtils.lerp(this.playerVel.z, _vec3A.z * moveSpeed, 1 - Math.exp(-accel * dt));
      } else {
        const drag = this.playerOnGround ? 12 : 2.5;
        this.playerVel.x = THREE.MathUtils.lerp(this.playerVel.x, 0, 1 - Math.exp(-drag * dt));
        this.playerVel.z = THREE.MathUtils.lerp(this.playerVel.z, 0, 1 - Math.exp(-drag * dt));
      }
    }

    // Gravity & ground clamping
    this.playerVel.y -= 24 * dt;
    this.playerPos.addScaledVector(this.playerVel, dt);

    const clamped = clampToPlayableArea(this.playerPos.x, this.playerPos.z, 1.5);
    this.playerPos.x = clamped.x;
    this.playerPos.z = clamped.z;

    let groundY = getGroundHeight(this.playerPos.x, this.playerPos.z);
    if (this.waterFrozen && getPondFactor(this.playerPos.x, this.playerPos.z) > 0.1) {
      groundY = Math.max(groundY, WATER_LEVEL + 0.05);
    }

    if (this.playerPos.y <= groundY) {
      this.playerPos.y = groundY;
      this.playerVel.y = 0;
      this.playerOnGround = true;
      this.jumpsRemaining = 2;
      this.coyoteTimer = 0.11;
    } else {
      this.playerOnGround = false;
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    }

    // Animate hero wizard limbs synced to ground speed
    const horizSpeed = Math.hypot(this.playerVel.x, this.playerVel.z);
    this.walkCycle += horizSpeed * dt * 1.4;
    const stride = Math.min(1, horizSpeed / 8) * 0.65;
    this.playerRig.leftLeg.rotation.x = Math.sin(this.walkCycle) * stride;
    this.playerRig.rightLeg.rotation.x = -Math.sin(this.walkCycle) * stride;
    this.playerRig.leftArm.rotation.x = -Math.sin(this.walkCycle) * stride * 0.7;
    if (!this.mouseLeftDown) {
      this.playerRig.rightArm.rotation.x = THREE.MathUtils.lerp(
        this.playerRig.rightArm.rotation.x,
        -0.38 + Math.sin(this.walkCycle) * 0.18,
        1 - Math.exp(-10 * dt),
      );
      this.playerRig.rightArm.rotation.z = THREE.MathUtils.lerp(this.playerRig.rightArm.rotation.z, 0.25, 1 - Math.exp(-10 * dt));
    }
    this.playerRig.staffGlow.rotation.y += dt * 2.5;
    this.playerRig.group.position.copy(this.playerPos);
    // Offset by Math.PI because the rig's face/staff front is local +Z while camera forward is -Z
    this.playerRig.group.rotation.y = this.playerYaw + Math.PI;
  }

  private updateEnemyAI(dt: number): void {
    if (this.enemyHp <= 0) return;

    if (this.enemySlowTimer > 0) this.enemySlowTimer = Math.max(0, this.enemySlowTimer - dt);
    if (this.enemyWardTimer > 0) this.enemyWardTimer = Math.max(0, this.enemyWardTimer - dt);
    if (this.enemyHitFlash > 0) this.enemyHitFlash = Math.max(0, this.enemyHitFlash - dt);
    if (this.enemyStunTimer > 0 || this.timeStopTimer > 0) {
      if (this.enemyStunTimer > 0) this.enemyStunTimer = Math.max(0, this.enemyStunTimer - dt);
      if (Math.random() < 0.3) {
        this.spawnParticle(
          this.enemyPos.x + (Math.random() - 0.5) * 1.4,
          this.enemyPos.y + 1.4 + Math.random() * 1.5,
          this.enemyPos.z + (Math.random() - 0.5) * 1.4,
          0,
          1.2,
          0,
          this.timeStopTimer > 0 ? 0xfde047 : 0x93c5fd,
          0.35,
          0.6,
          0,
        );
      }
      return;
    }

    const speedScale = this.enemySlowTimer > 0 ? 0.45 : 1.0;
    const toPlayer = _vec3B.copy(this.playerPos).sub(this.enemyPos);
    const dist = Math.hypot(toPlayer.x, toPlayer.z) || 1;
    const enemyYaw = Math.atan2(toPlayer.x, toPlayer.z);

    if (this.mode === 'boss') {
      // Hyperion, the Sun That Walks
      this.bossRig.haloRingA.rotation.z += dt * (1.2 + this.enemyPhase * 0.5);
      this.bossRig.haloRingB.rotation.y += dt * (0.9 + this.enemyPhase * 0.4);
      this.bossRig.sunHead.position.y = 4.95 + Math.sin(this.elapsed * 2.5) * 0.18;

      if (this.enemyWindupTimer > 0) {
        this.enemyWindupTimer -= dt;
        // Dramatic windup pose raising arms overhead
        this.bossRig.leftArm.rotation.x = THREE.MathUtils.lerp(this.bossRig.leftArm.rotation.x, -2.5, 0.14);
        this.bossRig.rightArm.rotation.x = THREE.MathUtils.lerp(this.bossRig.rightArm.rotation.x, -2.5, 0.14);
        if (this.enemyWindupTimer <= 0) {
          this.executeBossAttack();
        }
      } else {
        this.bossRig.leftArm.rotation.x = THREE.MathUtils.lerp(this.bossRig.leftArm.rotation.x, Math.sin(this.elapsed * 2) * 0.3, 0.1);
        this.bossRig.rightArm.rotation.x = THREE.MathUtils.lerp(this.bossRig.rightArm.rotation.x, -Math.sin(this.elapsed * 2) * 0.3, 0.1);

        // Relentless marching approach toward player
        if (dist > 8.5) {
          const marchSpeed = (2.8 + this.enemyPhase * 0.65) * speedScale;
          this.enemyPos.x += (toPlayer.x / dist) * marchSpeed * dt;
          this.enemyPos.z += (toPlayer.z / dist) * marchSpeed * dt;
          this.bossRig.leftLeg.rotation.x = Math.sin(this.elapsed * 3.5) * 0.42;
          this.bossRig.rightLeg.rotation.x = -Math.sin(this.elapsed * 3.5) * 0.42;
        }
        this.enemyActionTimer -= dt;
        if (this.enemyActionTimer <= 0) {
          this.startBossTelegraph();
        }
      }

      const gy = getGroundHeight(this.enemyPos.x, this.enemyPos.z);
      this.enemyPos.y = gy;
      this.bossRig.group.position.copy(this.enemyPos);
      this.bossRig.group.rotation.y = enemyYaw;
    } else {
      // Rival Mage / Sparring Mage AI
      this.rivalRig.wardMesh.visible = this.enemyWardTimer > 0;
      this.rivalRig.staffGlow.rotation.y += dt * 2.2;

      if (this.mode === 'duel') {
        const desiredDist = 14;
        const moveX = (toPlayer.x / dist) * (dist > desiredDist + 2 ? 1 : dist < desiredDist - 3 ? -1 : 0);
        const moveZ = (toPlayer.z / dist) * (dist > desiredDist + 2 ? 1 : dist < desiredDist - 3 ? -1 : 0);
        const strafeX = (-toPlayer.z / dist) * this.enemyStrafeDir;
        const strafeZ = (toPlayer.x / dist) * this.enemyStrafeDir;

        const aiSpeed = 5.4 * speedScale;
        this.enemyPos.x += (moveX * 0.7 + strafeX * 0.65) * aiSpeed * dt + this.enemyVel.x * dt;
        this.enemyPos.z += (moveZ * 0.7 + strafeZ * 0.65) * aiSpeed * dt + this.enemyVel.z * dt;
        this.enemyVel.multiplyScalar(Math.exp(-6 * dt));

        this.enemyActionTimer -= dt;
        if (this.enemyActionTimer <= 0) {
          this.enemyStrafeDir = Math.random() < 0.5 ? -1 : 1;
          this.executeRivalCast();
          this.enemyActionTimer = 1.65 + Math.random() * 1.1;
        }
      } else {
        // Calm idle sparring mage breathing
        this.enemyPos.x += this.enemyVel.x * dt;
        this.enemyPos.z += this.enemyVel.z * dt;
        this.enemyVel.multiplyScalar(Math.exp(-7 * dt));
      }

      const c = clampToPlayableArea(this.enemyPos.x, this.enemyPos.z, 3);
      this.enemyPos.x = c.x;
      this.enemyPos.z = c.z;
      this.enemyPos.y = getGroundHeight(this.enemyPos.x, this.enemyPos.z);
      this.rivalRig.group.position.copy(this.enemyPos);
      this.rivalRig.group.rotation.y = enemyYaw;
    }
  }

  private executeRivalCast(): void {
    const start = this.enemyPos.clone().add(new THREE.Vector3(0, 1.9, 0));
    const target = this.playerPos.clone().add(new THREE.Vector3(0, 1.1, 0));
    const roll = Math.random();

    if (roll < 0.22) {
      this.enemyWardTimer = 1.3;
      this.sound.playWard();
      return;
    }
    if (roll < 0.55) {
      // Rival Lightning snap
      this.spawnLightningBolt(start, target, 0xe879f9);
      this.sound.playLightning(0.2);
      this.applyExplosionDamage(target, 2.2, 12, 6, 'lightning', false);
      return;
    }
    // Rival Fireball projectile
    const dir = target.sub(start).normalize();
    const orb = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.38, 1),
      new THREE.MeshBasicMaterial({ color: 0xe879f9 }),
    );
    orb.position.copy(start);
    this.scene.add(orb);
    this.projectiles.push({
      mesh: orb,
      pos: start,
      vel: dir.multiplyScalar(17.5),
      radius: 0.45,
      spellId: 'fire',
      chargeRatio: 0.25,
      fromPlayer: false,
      life: 3.2,
      maxLife: 3.2,
      damage: 14,
      knockback: 9,
    });
    this.sound.playFire(0.2);
  }

  private startBossTelegraph(): void {
    const roll = Math.random();
    if (roll < 0.4) {
      this.enemyWindupAction = 'slam';
      this.enemyWindupTimer = 0.72;
      this.spawnTelegraph(this.enemyPos, 11.5, 'slam', 0.72);
    } else if (roll < 0.75) {
      this.enemyWindupAction = 'meteor';
      this.enemyWindupTimer = 0.78;
      const count = 2 + this.enemyPhase;
      for (let i = 0; i < count; i++) {
        const spot = this.playerPos.clone().add(
          new THREE.Vector3((Math.random() - 0.5) * 14, 0, (Math.random() - 0.5) * 14),
        );
        this.spawnTelegraph(spot, 3.6, 'meteor', 0.85 + i * 0.14);
      }
    } else {
      this.enemyWindupAction = 'beam';
      this.enemyWindupTimer = 0.65;
      this.sound.playFire(0.75);
    }
    this.enemyActionTimer = Math.max(1.8, 3.6 - this.enemyPhase * 0.5);
  }

  private spawnTelegraph(pos: THREE.Vector3, radius: number, kind: 'meteor' | 'slam' | 'beam', life: number): void {
    const mesh = new THREE.Mesh(
      new THREE.RingGeometry(radius * 0.78, radius, 28),
      new THREE.MeshBasicMaterial({
        color: kind === 'slam' ? 0xf59e0b : 0xef4444,
        transparent: true,
        opacity: 0.85,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(pos.x, getGroundHeight(pos.x, pos.z) + 0.14, pos.z);
    this.scene.add(mesh);
    this.telegraphs.push({ mesh, pos: mesh.position.clone(), life, maxLife: life, radius, kind });
  }

  private executeBossAttack(): void {
    if (this.enemyWindupAction === 'slam') {
      this.spawnShockwave(this.enemyPos, 15, 0xf59e0b, 0.7);
      this.spawnBurst(this.enemyPos, 28, 0xfbbf24, 12, 1.3, -9, 0.65);
      this.trauma = Math.min(1, this.trauma + 0.55);
      this.sound.playExplosion(1.3);
      this.applyExplosionDamage(this.enemyPos, 11.5, 20, 18, 'fire', false);
    } else if (this.enemyWindupAction === 'beam') {
      const start = this.enemyPos.clone().add(new THREE.Vector3(0, 8.2, 0));
      const target = this.playerPos.clone().add(new THREE.Vector3(0, 1.0, 0));
      this.spawnLightningBolt(start, target, 0xfde047);
      this.spawnBurst(target, 22, 0xf59e0b, 10, 1.2, -5, 0.55);
      this.applyExplosionDamage(target, 3.8, 18, 12, 'fire', false);
      this.sound.playLightning(0.8);
    }
  }

  private updateProjectiles(dt: number): void {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.life -= dt;
      p.pos.addScaledVector(p.vel, dt);
      p.mesh.position.copy(p.pos);
      if (p.spinSpeed) {
        p.mesh.rotation.y += dt * p.spinSpeed;
      } else if (p.spellId !== 'getsuga_tenshou' && p.spellId !== 'jet_gatling') {
        p.mesh.rotation.x += dt * 4;
        p.mesh.rotation.y += dt * 5;
      }

      // Trails behind elemental & anime projectiles
      if (p.spellId === 'fire' && Math.random() < 0.7) {
        this.spawnParticle(p.pos.x, p.pos.y, p.pos.z, (Math.random() - 0.5) * 1.5, 1.2, (Math.random() - 0.5) * 1.5, 0xfb923c, 0.35, 0.85, -1);
      } else if (p.spellId === 'hollow_purple' && Math.random() < 0.85) {
        this.spawnParticle(p.pos.x, p.pos.y, p.pos.z, (Math.random() - 0.5) * 3, (Math.random() - 0.5) * 3, (Math.random() - 0.5) * 3, Math.random() < 0.5 ? 0xc084fc : 0x38bdf8, 0.42, 1.05, 0);
      } else if (p.spellId === 'rasenshuriken' && Math.random() < 0.65) {
        this.spawnParticle(p.pos.x, p.pos.y, p.pos.z, (Math.random() - 0.5) * 2.5, (Math.random() - 0.5) * 2.5, (Math.random() - 0.5) * 2.5, 0x2dd4bf, 0.3, 0.75, 0);
      } else if (p.spellId === 'getsuga_tenshou' && Math.random() < 0.65) {
        this.spawnParticle(p.pos.x, p.pos.y, p.pos.z, (Math.random() - 0.5) * 2, 1.5, (Math.random() - 0.5) * 2, Math.random() < 0.4 ? 0xfacc15 : 0x111827, 0.32, 0.85, 0);
      }

      const groundY = getGroundHeight(p.pos.x, p.pos.z);

      // Piercing anime projectiles (Hollow Purple & Getsuga Tenshou) tear right through masonry & enemies
      if (p.piercing) {
        this.blocks.forEach((b) => {
          if (b.intact && b.pos.distanceTo(p.pos) <= b.radius + p.radius + 0.6) {
            b.intact = false;
            this.score += 24;
            this.spawnDestructionDebris(b.pos, b.baseColor.getHex(), 6, 13);
            const out = b.pos.clone().sub(p.pos).normalize();
            b.vel.addScaledVector(out, p.knockback * 0.65);
            b.vel.y += 7;
          }
        });
        if (p.fromPlayer) {
          this.monsters.forEach((m) => {
            if (!m.alive) return;
            const mCenter = m.pos.clone().add(new THREE.Vector3(0, m.rig.variant === 'brute' ? 2.0 : 1.65, 0));
            if (mCenter.distanceTo(p.pos) <= m.radius + p.radius + 0.8) {
              const out = mCenter.clone().sub(p.pos).setY(0.3).normalize();
              this.damageMonster(m, p.damage * 0.55, out, p.knockback * 0.55);
            }
          });
        }
        if (p.fromPlayer && !p.hitEnemy && this.enemyHp > 0) {
          const eCenter = this.enemyPos.clone().add(new THREE.Vector3(0, this.mode === 'boss' ? 3.5 : 1.3, 0));
          if (eCenter.distanceTo(p.pos) <= (this.mode === 'boss' ? 3.6 : 1.7) + p.radius) {
            p.hitEnemy = true;
            this.damageEnemy(p.damage);
            this.spawnShockwave(eCenter, p.spellId === 'hollow_purple' ? 8 : 5, p.spellId === 'hollow_purple' ? 0xc084fc : 0xfacc15, 0.45);
            this.spawnBurst(eCenter, 24, p.spellId === 'hollow_purple' ? 0xc084fc : 0xfacc15, 13, 1.2, -3, 0.6);
            this.trauma = Math.min(1, this.trauma + 0.45);
          }
        }
        if (p.life <= 0) {
          if (p.spellId === 'hollow_purple') {
            this.spawnShockwave(p.pos, 10, 0xc084fc, 0.55);
            this.applyExplosionDamage(p.pos, 7.5, 45, 28, 'hollow_purple', true);
          }
          this.scene.remove(p.mesh);
          this.projectiles.splice(i, 1);
        }
        continue;
      }

      let collided = p.pos.y <= groundY + p.radius * 0.6 || p.life <= 0;

      // Check block collisions
      if (!collided) {
        for (const b of this.blocks) {
          if (b.intact && b.pos.distanceTo(p.pos) <= b.radius + p.radius) {
            collided = true;
            break;
          }
        }
      }

      // Check enemy hit
      if (!collided && p.fromPlayer && this.enemyHp > 0) {
        const eCenter = this.enemyPos.clone().add(new THREE.Vector3(0, this.mode === 'boss' ? 3.5 : 1.3, 0));
        if (eCenter.distanceTo(p.pos) <= (this.mode === 'boss' ? 3.4 : 1.35) + p.radius) {
          collided = true;
        }
      }

      // Check cursed monster hit
      if (!collided && p.fromPlayer) {
        for (const m of this.monsters) {
          if (!m.alive) continue;
          const mCenter = m.pos.clone().add(new THREE.Vector3(0, m.rig.variant === 'brute' ? 2.0 : 1.65, 0));
          if (mCenter.distanceTo(p.pos) <= m.radius + p.radius) {
            collided = true;
            break;
          }
        }
      }

      // Check player hit / parry deflection
      if (!collided && !p.fromPlayer) {
        const pCenter = this.playerPos.clone().add(new THREE.Vector3(0, 1.15, 0));
        if (pCenter.distanceTo(p.pos) <= 1.2 + p.radius) {
          if (this.wardActive) {
            p.fromPlayer = true;
            p.vel.negate().multiplyScalar(1.35);
            this.sound.playWard();
            this.showComboBanner('Parried!', '#fde047', 150);
            continue;
          }
          collided = true;
        }
      }

      // Check Fire + Black Hole = Solar Collapse combo
      if (!collided && p.spellId === 'fire') {
        const hitHole = this.blackHoles.find((bh) => bh.pos.distanceTo(p.pos) < 3.4);
        if (hitHole) {
          hitHole.supernovaBoost = true;
          hitHole.life = Math.min(hitHole.life, 0.25);
          const combo = resolveElementalCombo('fire', 'none', true);
          if (combo) this.triggerCombo(combo.name, combo.color, combo.bonusScore, hitHole.pos);
          collided = true;
        }
      }

      if (collided) {
        if (p.spellId === 'rasenshuriken') {
          this.applyExplosionDamage(p.pos, 7.2 + p.chargeRatio * 2.5, p.damage, p.knockback, p.spellId, true);
          this.spawnShockwave(p.pos, 9.5, 0x2dd4bf, 0.55);
          this.spawnBurst(p.pos, 26, 0x99f6e4, 14, 1.15, -2, 0.65);
          this.sound.playExplosion(1.1);
          this.trauma = Math.min(1, this.trauma + 0.42);
          if (this.detectSurfaceAt(p.pos) === 'fire') {
            const combo = resolveElementalCombo('rasenshuriken', 'fire');
            if (combo) this.triggerCombo(combo.name, combo.color, combo.bonusScore, p.pos);
          }
        } else if (p.spellId === 'jet_gatling') {
          this.applyExplosionDamage(p.pos, 2.2, p.damage, p.knockback, p.spellId, true);
          this.spawnBurst(p.pos, 8, 0xfbbf24, 9, 0.72, -5, 0.35);
          this.trauma = Math.min(1, this.trauma + 0.08);
        } else {
          const impact = computeSpellImpact(p.spellId === 'stone' ? 'stone' : 'fire', p.chargeRatio);
          this.applyExplosionDamage(p.pos, impact.radius, p.damage, p.knockback, p.spellId, p.fromPlayer);
          if (p.spellId === 'fire') {
            this.spawnShockwave(p.pos, impact.radius, 0xfb923c, 0.4);
            this.spawnBurst(p.pos, 20, 0xfde047, 9.5, 0.95 + p.chargeRatio * 0.7, -5, 0.55);
            this.addGroundPatch(p.pos, 2.5 + p.chargeRatio * 2.2, 'fire', 9.5);
            this.sound.playExplosion(0.65 + p.chargeRatio * 0.6);
            this.trauma = Math.min(1, this.trauma + 0.18 + p.chargeRatio * 0.25);

            // Check Fire + Ice = Steam Blast
            if (this.detectSurfaceAt(p.pos) === 'ice') {
              const combo = resolveElementalCombo('fire', 'ice');
              if (combo) this.triggerCombo(combo.name, combo.color, combo.bonusScore, p.pos);
            }
          } else {
            this.spawnBurst(p.pos, 16, 0xc2a67d, 8, 1.0, -14, 0.5);
            this.sound.playStone();
          }
        }

        this.scene.remove(p.mesh);
        this.projectiles.splice(i, 1);
      }
    }
  }

  private updateBlocks(dt: number): void {
    for (let i = this.blocks.length - 1; i >= 0; i--) {
      const b = this.blocks[i];

      if (b.temporary && b.life !== undefined) {
        b.life -= dt;
        if (b.life <= 0) {
          this.scene.remove(b.mesh);
          this.blocks.splice(i, 1);
          continue;
        }
      }

      if (this.rewindActive && !b.temporary) {
        // Smooth golden temporal rewind back to pristine home position!
        b.pos.lerp(b.homePos, 1 - Math.exp(-5.5 * dt));
        b.mesh.position.copy(b.pos);
        b.mesh.quaternion.slerp(b.homeQuat, 1 - Math.exp(-6.5 * dt));
        b.vel.set(0, 0, 0);
        b.angVel.set(0, 0, 0);
        if (b.pos.distanceTo(b.homePos) < 0.08) {
          b.pos.copy(b.homePos);
          b.mesh.position.copy(b.homePos);
          b.mesh.quaternion.copy(b.homeQuat);
          b.intact = true;
          b.scorched = false;
          b.frozen = false;
          (b.mesh.material as THREE.MeshStandardMaterial).color.copy(b.baseColor);
        }
        continue;
      }

      if (b.intact) continue;

      b.vel.y -= 21 * dt;
      b.pos.addScaledVector(b.vel, dt);
      b.mesh.position.copy(b.pos);
      b.mesh.rotation.x += b.angVel.x * dt;
      b.mesh.rotation.y += b.angVel.y * dt;
      b.mesh.rotation.z += b.angVel.z * dt;

      const gy = getGroundHeight(b.pos.x, b.pos.z) + b.radius * 0.55;
      if (b.pos.y < gy) {
        b.pos.y = gy;
        b.mesh.position.y = gy;
        b.vel.y = Math.abs(b.vel.y) > 2.2 ? -b.vel.y * 0.34 : 0;
        b.vel.x *= 0.78;
        b.vel.z *= 0.78;
        b.angVel.multiplyScalar(0.75);
      }
    }
  }

  private updateBlackHoles(dt: number): void {
    for (let i = this.blackHoles.length - 1; i >= 0; i--) {
      const bh = this.blackHoles[i];
      bh.life -= dt;
      bh.ring.rotation.z += dt * 4.5;
      bh.core.scale.setScalar(0.92 + Math.sin(this.elapsed * 14) * 0.08);

      // Pull rubble & enemies violently inward
      this.blocks.forEach((b) => {
        const d = b.pos.distanceTo(bh.pos);
        if (d < bh.radius && d > 0.8) {
          if (b.intact && d < bh.radius * 0.78) {
            b.intact = false;
            this.score += 18;
          }
          if (!b.intact) {
            _vec3C.copy(bh.pos).sub(b.pos).normalize();
            b.vel.addScaledVector(_vec3C, (26 / Math.max(2, d * 0.4)) * dt * 8);
            // Slight orbital swirl
            b.vel.x += -_vec3C.z * dt * 10;
            b.vel.z += _vec3C.x * dt * 10;
          }
        }
      });

      if (this.enemyHp > 0) {
        const d = this.enemyPos.distanceTo(bh.pos);
        if (d < bh.radius) {
          _vec3C.copy(bh.pos).sub(this.enemyPos).setY(0).normalize();
          this.enemyPos.addScaledVector(_vec3C, dt * (this.mode === 'boss' ? 1.8 : 4.2));
        }
      }

      if (Math.random() < 0.65) {
        const a = Math.random() * Math.PI * 2;
        const dist = 3.5 + Math.random() * 5;
        this.spawnParticle(
          bh.pos.x + Math.cos(a) * dist,
          bh.pos.y + (Math.random() - 0.5) * 3,
          bh.pos.z + Math.sin(a) * dist,
          -Math.cos(a) * 6,
          0,
          -Math.sin(a) * 6,
          0xc084fc,
          0.42,
          0.7,
          0,
        );
      }

      if (bh.life <= 0) {
        const boomRadius = bh.supernovaBoost ? 14 : 9;
        const boomDmg = bh.supernovaBoost ? 72 : 42;
        this.spawnShockwave(bh.pos, boomRadius, bh.supernovaBoost ? 0xfde047 : 0xc084fc, 0.58);
        this.spawnBurst(bh.pos, 32, bh.supernovaBoost ? 0xfb923c : 0xe879f9, 15, 1.35, -3, 0.72);
        this.applyExplosionDamage(bh.pos, boomRadius, boomDmg, 24, 'singularity', bh.fromPlayer);
        this.sound.playExplosion(bh.supernovaBoost ? 1.5 : 1.15);
        this.trauma = Math.min(1, this.trauma + 0.65);
        this.hitstopTimer = 0.055;
        this.scene.remove(bh.group);
        this.blackHoles.splice(i, 1);
      }
    }
  }

  private updateTornadoes(dt: number): void {
    for (let i = this.tornadoes.length - 1; i >= 0; i--) {
      const t = this.tornadoes[i];
      t.life -= dt;
      t.pos.addScaledVector(t.vel, dt);
      t.pos.y = getGroundHeight(t.pos.x, t.pos.z);
      t.group.position.copy(t.pos);
      t.group.rotation.y += dt * 7.5;

      this.blocks.forEach((b) => {
        if (b.pos.distanceTo(t.pos) < t.radius) {
          b.intact = false;
          b.vel.y += 18 * dt;
          b.vel.x += Math.sin(this.elapsed * 8) * 6 * dt;
        }
      });

      if (this.enemyHp > 0 && this.enemyPos.distanceTo(t.pos) < t.radius + 1) {
        this.damageEnemy(Math.round(14 * dt));
      }

      if (Math.random() < 0.75) {
        this.spawnParticle(
          t.pos.x + (Math.random() - 0.5) * 2.5,
          t.pos.y + Math.random() * 5,
          t.pos.z + (Math.random() - 0.5) * 2.5,
          (Math.random() - 0.5) * 4,
          6,
          (Math.random() - 0.5) * 4,
          0xfb923c,
          0.45,
          0.95,
          0,
        );
      }

      if (t.life <= 0) {
        this.scene.remove(t.group);
        this.tornadoes.splice(i, 1);
      }
    }
  }

  private updateGroundPatches(dt: number): void {
    for (let i = this.groundPatches.length - 1; i >= 0; i--) {
      const gp = this.groundPatches[i];
      gp.life -= dt;
      const ratio = Math.max(0, gp.life / gp.maxLife);
      (gp.mesh.material as THREE.MeshBasicMaterial).opacity = ratio * (gp.kind === 'fire' ? 0.55 : gp.kind === 'ice' ? 0.62 : 0.88);

      if ((gp.kind === 'fire' || gp.kind === 'amaterasu') && Math.random() < 0.4) {
        const a = Math.random() * Math.PI * 2;
        const r = Math.random() * gp.radius * 0.85;
        this.spawnParticle(
          gp.pos.x + Math.cos(a) * r,
          gp.pos.y + 0.15,
          gp.pos.z + Math.sin(a) * r,
          (Math.random() - 0.5) * 0.8,
          2.8 + Math.random() * 2.5,
          (Math.random() - 0.5) * 0.8,
          gp.kind === 'amaterasu' ? (Math.random() < 0.65 ? 0x090514 : 0xa855f7) : (Math.random() < 0.5 ? 0xf97316 : 0xfde047),
          0.48,
          0.88,
          0.5,
        );
      }
      if (gp.kind === 'amaterasu' && this.enemyHp > 0 && this.enemyPos.distanceTo(gp.pos) < gp.radius + 1.2) {
        this.damageEnemy(18 * dt);
      }

      if (gp.life <= 0) {
        this.scene.remove(gp.mesh);
        this.groundPatches.splice(i, 1);
      }
    }
  }

  private updateAnimePowers(dt: number): void {
    // 1. Hero cast aura pulse
    if (this.castAuraTimer > 0) {
      this.castAuraTimer = Math.max(0, this.castAuraTimer - dt);
      if (this.castAuraMesh) {
        const s = 1.0 + Math.sin(this.elapsed * 18) * 0.14 + (0.65 - this.castAuraTimer) * 0.55;
        this.castAuraMesh.scale.setScalar(Math.max(0.85, s));
        this.castAuraMesh.rotation.z += dt * 5.8;
        (this.castAuraMesh.material as THREE.MeshBasicMaterial).opacity = Math.min(0.82, this.castAuraTimer * 1.5);
        if (this.castAuraTimer <= 0) this.castAuraMesh.visible = false;
      }
    }

    // 1b. Live Transformation Aura Rings & Divine Pillar (Phases 2–5)
    if (this.transformGroup && this.transformationPhase >= 2) {
      this.transformGroup.visible = true;
      const p = this.transformationPhase;
      const burst = this.transformBurstTimer > 0 ? this.transformBurstTimer / 1.15 : 0;
      if (this.transformBurstTimer > 0) {
        this.transformBurstTimer = Math.max(0, this.transformBurstTimer - dt);
      }
      const speedMult = 1 + (p - 2) * 0.65 + burst * 2.4;
      this.transformRings.forEach((ring, idx) => {
        if (idx === 0) {
          ring.rotation.z += dt * 2.2 * speedMult;
          ring.rotation.x = Math.PI / 2 + Math.sin(this.elapsed * 2.4) * 0.18;
        } else if (idx === 1) {
          ring.rotation.y -= dt * 3.1 * speedMult;
          ring.rotation.x = 0.4 + Math.cos(this.elapsed * 2.8) * 0.25;
        } else {
          ring.rotation.z -= dt * 1.8 * speedMult;
          ring.scale.setScalar(0.85 + p * 0.08 + Math.sin(this.elapsed * 8) * 0.06 + burst * 0.45);
        }
        ring.visible = idx === 0 || idx === 2 || p >= 3;
      });
      if (this.transformPillar) {
        const pulse = 0.8 + (p - 2) * 0.08 + Math.sin(this.elapsed * 12) * 0.05 + burst * 0.28;
        this.transformPillar.scale.set(pulse, 1 + burst * 0.35, pulse);
        (this.transformPillar.material as THREE.MeshBasicMaterial).opacity =
          Math.min(0.18, 0.045 + (p - 2) * 0.025 + burst * 0.08);
      }
      if (Math.random() < 0.28 + (p - 2) * 0.16) {
        const info = TRANSFORMATION_PHASES.find((x) => x.phase === p) ?? TRANSFORMATION_PHASES[0];
        const hex = new THREE.Color(info.color).getHex();
        const a = Math.random() * Math.PI * 2;
        const r = 0.8 + Math.random() * 1.4;
        this.spawnParticle(
          this.playerPos.x + Math.cos(a) * r,
          this.playerPos.y + 0.3 + Math.random() * 1.2,
          this.playerPos.z + Math.sin(a) * r,
          Math.cos(a) * 0.6,
          3.2 + Math.random() * 2.6,
          Math.sin(a) * 0.6,
          hex,
          0.45,
          0.7 + p * 0.08,
          0,
        );
      }
    } else if (this.transformGroup) {
      this.transformGroup.visible = false;
    }

    // 1c. Subtle hero cast kick animation
    if (this.playerStaffKick > 0) {
      this.playerRig.body.rotation.x = Math.sin(this.playerStaffKick * Math.PI) * 0.14;
    } else {
      this.playerRig.body.rotation.x = THREE.MathUtils.lerp(this.playerRig.body.rotation.x, 0, Math.min(1, dt * 10));
    }

    // 2. Rapid Jet Gatling barrage
    if (this.gatlingQueue > 0) {
      this.gatlingTimer -= dt;
      if (this.gatlingTimer <= 0) {
        this.fireSingleGatlingPunch();
        this.gatlingQueue--;
        this.gatlingTimer = 0.065;
      }
    }

    // 3. Bajrang Gun colossal fist drop
    for (let i = this.giantFists.length - 1; i >= 0; i--) {
      const f = this.giantFists[i];
      if (!f.impacted) {
        f.velY -= 68 * dt;
        f.y += f.velY * dt;
        f.group.position.y = f.y;
        f.telegraph.rotation.z += dt * 3;
        if (f.y <= f.targetPos.y + 1.2) {
          f.impacted = true;
          f.group.position.y = f.targetPos.y + 1.2;
          f.life = 0.65;
          this.scene.remove(f.telegraph);
          this.spawnShockwave(f.targetPos, 18, 0xf59e0b, 0.72);
          this.spawnShockwave(f.targetPos, 12, 0xdc2626, 0.55);
          this.spawnBurst(f.targetPos, 38, 0xfde047, 16, 1.45, -8, 0.75);
          this.applyExplosionDamage(f.targetPos, 12.5, 95, 36, 'bajrang_gun', true);
          this.sound.playBajrangImpact();
          this.trauma = Math.min(1, this.trauma + 0.85);
          this.hitstopTimer = 0.065;
        }
      } else {
        f.life -= dt;
        f.group.scale.multiplyScalar(1 + dt * 0.25);
        if (f.life <= 0) {
          this.scene.remove(f.group);
          this.giantFists.splice(i, 1);
        }
      }
    }

    // 4. Kamehameha sustained energy beams
    for (let i = this.beams.length - 1; i >= 0; i--) {
      const b = this.beams[i];
      b.life -= dt;
      b.dmgAccum += dt;
      b.rings.forEach((r, idx) => {
        r.position.z = ((r.position.z + dt * 28) % 30) + 1.5;
        r.scale.setScalar(1 + Math.sin(this.elapsed * 20 + idx) * 0.14);
      });
      if (b.dmgAccum >= 0.12) {
        b.dmgAccum = 0;
        for (let step = 4; step <= 32; step += 4) {
          const sample = b.origin.clone().addScaledVector(b.dir, step);
          this.applyExplosionDamage(sample, 3.1, 14, 14, 'kamehameha', true);
        }
        this.spawnBurst(b.origin.clone().addScaledVector(b.dir, 18), 8, 0x7dd3fc, 9, 0.9, 0, 0.35);
      }
      if (b.life <= 0) {
        this.scene.remove(b.group);
        this.beams.splice(i, 1);
      }
    }

    // 5. Active Domain Expansions (Malevolent Shrine / Unlimited Void) + cinematic anime spawn reveal
    if (this.domainActive) {
      this.domainTimer -= dt;
      if (this.domainIntroTimer > 0) {
        this.domainIntroTimer = Math.max(0, this.domainIntroTimer - dt);
      }
      const introProgress = 1 - this.domainIntroTimer / this.domainIntroDuration;
      const eased = 1 - Math.pow(1 - introProgress, 3);

      if (this.domainKind === 'shrine') {
        if (this.domainGroup) {
          // Rise dramatically from beneath the dark mirror floor!
          this.domainGroup.position.y = this.shrineTargetY - 3.6 * (1 - eased);
        }
        this.shrineSlashAccum += dt;
        if (this.shrineSlashAccum >= 0.18) {
          this.shrineSlashAccum = 0;
          const liveMonster = this.monsters.find((m) => m.alive);
          const slashCenter = liveMonster
            ? liveMonster.pos.clone()
            : this.enemyHp > 0
              ? this.enemyPos.clone()
              : this.playerPos.clone().addScaledVector(new THREE.Vector3(-Math.sin(this.playerYaw), 0, -Math.cos(this.playerYaw)), 12);
          slashCenter.y += 1.5;
          const p1 = slashCenter.clone().add(new THREE.Vector3((Math.random() - 0.5) * 10, (Math.random() - 0.5) * 3.5, (Math.random() - 0.5) * 10));
          const p2 = slashCenter.clone().add(new THREE.Vector3((Math.random() - 0.5) * 10, (Math.random() - 0.5) * 3.5, (Math.random() - 0.5) * 10));
          this.spawnLightningBolt(p1, p2, Math.random() < 0.72 ? 0xef4444 : 0x22d3ee);
          this.applyExplosionDamage(slashCenter, 9.5, 13, 8, 'malevolent_shrine', true);
          this.sound.playSlashWave();
        }
        // Trigger Sukuna's Fūga (開 / Divine Flame) golden-amber pillar mid-domain matching the JJK video!
        if (!this.shrineFugaTriggered && this.domainTimer <= 3.3 && this.domainGroup) {
          this.shrineFugaTriggered = true;
          const pillar = new THREE.Group();
          pillar.position.set(this.domainGroup.position.x, this.shrineTargetY, this.domainGroup.position.z);
          const innerCore = new THREE.Mesh(
            new THREE.CylinderGeometry(1.9, 3.1, 28, 16, 1, true),
            new THREE.MeshBasicMaterial({
              color: 0xfef08a,
              transparent: true,
              opacity: 0.72,
              side: THREE.DoubleSide,
              blending: THREE.AdditiveBlending,
              depthWrite: false,
            }),
          );
          innerCore.position.y = 14;
          const outerFlame = new THREE.Mesh(
            new THREE.CylinderGeometry(3.8, 5.8, 26, 16, 1, true),
            new THREE.MeshBasicMaterial({
              color: 0xf97316,
              transparent: true,
              opacity: 0.52,
              side: THREE.DoubleSide,
              blending: THREE.AdditiveBlending,
              depthWrite: false,
            }),
          );
          outerFlame.position.y = 13;
          pillar.add(innerCore, outerFlame);
          this.scene.add(pillar);
          this.shrineFugaPillar = pillar;
          this.spawnShockwave(pillar.position, 26, 0xf97316, 0.85);
          this.applyExplosionDamage(pillar.position, 18, 45, 22, 'malevolent_shrine', true);
          this.sound.playExplosion(1.3);
          this.trauma = Math.min(1, this.trauma + 0.65);
          this.showComboBanner('Fūga · Divine Flame!', '#fde047', 350);
        }
        if (this.shrineFugaPillar) {
          this.shrineFugaPillar.rotation.y += dt * 3.8;
          const pulse = 1 + Math.sin(this.elapsed * 22) * 0.08;
          this.shrineFugaPillar.scale.set(pulse, 1, pulse);
        }
      } else if (this.domainKind === 'void' && this.voidRig) {
        // Burst the cosmic black-hole sky open from the center outward!
        const targetScale = 0.55 + eased * 0.45;
        this.voidRig.group.scale.setScalar(targetScale);
        this.voidRig.ringOuter.rotation.z += dt * 0.9;
        this.voidRig.stars.rotation.y += dt * 0.08;
        this.voidRig.blackHoleEye.scale.setScalar(1.0 + Math.sin(this.elapsed * 3.5) * 0.03);

        this.domainTickAccum += dt;
        if (this.domainTickAccum >= 0.34) {
          this.domainTickAccum = 0;
          if (this.enemyHp > 0) this.damageEnemy(11);
          this.monsters.forEach((m) => {
            if (m.alive) this.damageMonster(m, 11, new THREE.Vector3(0, 0.2, 0), 0);
          });
        }
      }
      if (this.domainTimer <= 0) {
        this.endDomainEffect();
      }
    }
  }

  private spawnDestructionDebris(pos: THREE.Vector3, colorHex: number, count: number, speed: number): void {
    const maxShards = 160;
    for (let i = 0; i < count; i++) {
      if (this.shatterShards.length >= maxShards) {
        const old = this.shatterShards.shift();
        if (old) {
          this.scene.remove(old.mesh);
          old.mesh.geometry.dispose();
          (old.mesh.material as THREE.Material).dispose();
        }
      }
      const size = 0.16 + Math.random() * 0.28;
      const geo = i % 2 === 0
        ? new THREE.OctahedronGeometry(size, 0)
        : new THREE.BoxGeometry(size * 1.4, size * 0.85, size * 0.7);
      const mat = new THREE.MeshStandardMaterial({
        color: colorHex,
        roughness: 0.72,
        metalness: 0.1,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(
        pos.x + (Math.random() - 0.5) * 0.9,
        pos.y + (Math.random() - 0.5) * 0.9,
        pos.z + (Math.random() - 0.5) * 0.9,
      );
      mesh.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
      this.scene.add(mesh);
      const theta = Math.random() * Math.PI * 2;
      const spd = speed * (0.4 + Math.random() * 0.85);
      const maxLife = 1.0 + Math.random() * 0.75;
      this.shatterShards.push({
        mesh,
        vel: new THREE.Vector3(Math.cos(theta) * spd, 3.5 + Math.random() * 8.5, Math.sin(theta) * spd),
        angVel: new THREE.Vector3((Math.random() - 0.5) * 14, (Math.random() - 0.5) * 14, (Math.random() - 0.5) * 14),
        life: maxLife,
        maxLife,
      });
    }
  }

  private updateShatterShards(dt: number): void {
    for (let i = this.shatterShards.length - 1; i >= 0; i--) {
      const s = this.shatterShards[i];
      s.life -= dt;
      if (s.life <= 0) {
        this.scene.remove(s.mesh);
        s.mesh.geometry.dispose();
        (s.mesh.material as THREE.Material).dispose();
        this.shatterShards.splice(i, 1);
        continue;
      }
      s.vel.y -= 24 * dt;
      s.mesh.position.addScaledVector(s.vel, dt);
      const gY = getGroundHeight(s.mesh.position.x, s.mesh.position.z) + 0.14;
      if (s.mesh.position.y < gY) {
        s.mesh.position.y = gY;
        s.vel.y *= -0.35;
        s.vel.x *= 0.72;
        s.vel.z *= 0.72;
      }
      s.mesh.rotation.x += s.angVel.x * dt;
      s.mesh.rotation.y += s.angVel.y * dt;
      s.mesh.rotation.z += s.angVel.z * dt;
      const scale = Math.max(0.05, Math.min(1, s.life / (s.maxLife * 0.45)));
      s.mesh.scale.setScalar(scale);
    }
  }

  private spawnMonsterWave(count = 5): void {
    // Keep monsters on the emerald flanks & behind the canal town so the initial bridge vista shines!
    const spots: Array<{ x: number; z: number; variant: 'brute' | 'stalker' }> = [
      { x: -19.5, z: 4.5, variant: 'brute' },
      { x: 20.5, z: 3.5, variant: 'stalker' },
      { x: 18.5, z: -15.5, variant: 'brute' },
      { x: -21.0, z: -14.5, variant: 'stalker' },
      { x: 4.0, z: -27.5, variant: 'stalker' },
      { x: -14.0, z: -26.0, variant: 'brute' },
    ];
    for (let i = 0; i < Math.min(count, spots.length); i++) {
      const spot = spots[i];
      const rig = createCursedMonster(spot.variant, this.contactShadowTex);
      const y = getGroundHeight(spot.x, spot.z);
      rig.group.position.set(spot.x, y, spot.z);
      this.scene.add(rig.group);
      const maxHp = spot.variant === 'brute' ? 95 : 65;
      this.monsters.push({
        id: this.monsterIdCounter++,
        rig,
        pos: new THREE.Vector3(spot.x, y, spot.z),
        homePos: new THREE.Vector3(spot.x, y, spot.z),
        vel: new THREE.Vector3(),
        hp: maxHp,
        maxHp,
        radius: spot.variant === 'brute' ? 1.85 : 1.45,
        walkPhase: Math.random() * Math.PI * 2,
        hitFlash: 0,
        attackTimer: 1.4 + Math.random() * 1.2,
        wanderAngle: Math.random() * Math.PI * 2,
        wanderTimer: 1.5 + Math.random() * 2.5,
        alive: true,
        deathTimer: 0,
      });
    }
  }

  private damageMonster(m: ActiveMonster, amount: number, knockDir: THREE.Vector3, knockSpeed: number): void {
    if (!m.alive || amount <= 0) return;
    m.hp = Math.max(0, m.hp - amount);
    m.hitFlash = 0.14;
    if (knockSpeed > 0) {
      m.vel.addScaledVector(knockDir, knockSpeed);
    }
    this.score += Math.round(amount * 3);
    if (this.score > this.bestScore) this.bestScore = this.score;

    const frac = Math.max(0.001, m.hp / m.maxHp);
    m.rig.hpBarFill.scale.x = frac;
    m.rig.hpBarFill.position.x = -((1 - frac) * 1.65) * 0.5;

    const mCenter = m.pos.clone().add(new THREE.Vector3(0, m.rig.variant === 'brute' ? 2.1 : 1.7, 0));
    this.spawnBurst(mCenter, 6, m.rig.variant === 'brute' ? 0xf97316 : 0xa855f7, 7, 0.7, -5, 0.3);

    if (m.hp <= 0) {
      m.alive = false;
      m.deathTimer = 0.28;
      this.monstersDefeated++;
      this.score += 180;
      if (this.score > this.bestScore) this.bestScore = this.score;
      const color = m.rig.variant === 'brute' ? 0xef4444 : 0xa855f7;
      this.spawnDestructionDebris(mCenter, m.rig.variant === 'brute' ? 0x2f1930 : 0x1e2c44, 14, 15);
      this.spawnDestructionDebris(mCenter, 0xdcd3c6, 5, 13);
      this.spawnShockwave(mCenter, 6.5, color, 0.52);
      this.spawnBurst(mCenter, 24, color, 13, 1.15, -4, 0.58);
      this.sound.playExplosion(0.85);
      this.trauma = Math.min(1, this.trauma + 0.35);
      this.hitstopTimer = Math.max(this.hitstopTimer, 0.032);
      this.showComboBanner('Cursed Spirit Shattered!', m.rig.variant === 'brute' ? '#f87171' : '#c084fc', 180);
      this.scene.remove(m.rig.group);
    }
  }

  private updateMonsters(dt: number): void {
    const aliveCount = this.monsters.filter((m) => m.alive).length;
    if (aliveCount === 0 && this.state === 'playing') {
      this.monsterRespawnTimer += dt;
      if (this.monsterRespawnTimer >= 4.0) {
        this.monsterRespawnTimer = 0;
        this.monsters.forEach((m) => this.scene.remove(m.rig.group));
        this.monsters = [];
        this.spawnMonsterWave(5);
        this.showComboBanner('New Cursed Wave!', '#c084fc', 0);
      }
      return;
    }

    const stunned = this.enemyStunTimer > 0 || this.timeStopTimer > 0;
    this.monsters.forEach((m) => {
      if (!m.alive) return;
      m.rig.hpBarGroup.quaternion.copy(this.camera.quaternion);
      m.rig.core.rotation.y += dt * 3.0;
      m.rig.core.rotation.x += dt * 2.1;

      if (m.hitFlash > 0) {
        m.hitFlash = Math.max(0, m.hitFlash - dt);
        m.rig.body.scale.setScalar(1.0 + m.hitFlash * 0.6);
      } else {
        m.rig.body.scale.setScalar(1.0);
      }

      if (stunned) {
        m.rig.hpBarFill.visible = true;
        return;
      }

      // Roam lazily or stalk closer when the player comes near
      const toPlayer = _vec3A.set(this.playerPos.x - m.pos.x, 0, this.playerPos.z - m.pos.z);
      const dist = toPlayer.length();
      let speed = 1.65;
      if (dist < 19 && dist > 2.3) {
        toPlayer.normalize();
        m.vel.x += toPlayer.x * speed * dt * 2.4;
        m.vel.z += toPlayer.z * speed * dt * 2.4;
        m.rig.group.rotation.y = Math.atan2(toPlayer.x, toPlayer.z);
      } else if (dist >= 19) {
        m.wanderTimer -= dt;
        if (m.wanderTimer <= 0) {
          m.wanderTimer = 2.0 + Math.random() * 2.5;
          m.wanderAngle = Math.atan2(m.homePos.z - m.pos.z, m.homePos.x - m.pos.x) + (Math.random() - 0.5) * 1.8;
        }
        m.vel.x += Math.cos(m.wanderAngle) * speed * dt * 1.4;
        m.vel.z += Math.sin(m.wanderAngle) * speed * dt * 1.4;
        m.rig.group.rotation.y = Math.atan2(Math.cos(m.wanderAngle), Math.sin(m.wanderAngle));
      }

      // Dampen velocity & keep out of deep pond
      m.vel.multiplyScalar(Math.exp(-4.5 * dt));
      m.pos.addScaledVector(m.vel, dt);
      const clamped = clampToPlayableArea(m.pos.x, m.pos.z);
      m.pos.x = clamped.x;
      m.pos.z = clamped.z;
      m.pos.y = getGroundHeight(m.pos.x, m.pos.z);
      m.rig.group.position.copy(m.pos);

      // Animated stride
      const hSpeed = Math.hypot(m.vel.x, m.vel.z);
      m.walkPhase += dt * (2.5 + hSpeed * 2.6);
      const swing = Math.sin(m.walkPhase) * Math.min(0.65, 0.25 + hSpeed * 0.2);
      m.rig.leftLeg.rotation.x = swing;
      m.rig.rightLeg.rotation.x = -swing;
      m.rig.leftArm.rotation.x = -swing * 0.85;
      m.rig.rightArm.rotation.x = swing * 0.85;

      // Gentle melee bump when right next to the player
      if (dist <= 2.35) {
        m.attackTimer -= dt;
        if (m.attackTimer <= 0) {
          m.attackTimer = 1.9;
          if (this.wardActive) {
            this.sound.playWard();
            this.spawnBurst(m.pos.clone().add(new THREE.Vector3(0, 1.8, 0)), 10, 0xfde047, 7, 0.7, -3, 0.3);
          } else if (this.mode !== 'sandbox') {
            this.damagePlayer(6);
          }
        }
      }
    });
  }

  private updateVisualEffects(dt: number): void {
    for (let i = this.lightningBolts.length - 1; i >= 0; i--) {
      const l = this.lightningBolts[i];
      l.life -= dt;
      (l.line.material as THREE.LineBasicMaterial).opacity = Math.max(0, l.life / 0.24);
      if (l.life <= 0) {
        this.scene.remove(l.line);
        l.line.geometry.dispose();
        this.lightningBolts.splice(i, 1);
      }
    }

    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const s = this.shockwaves[i];
      s.life -= dt;
      const t = 1 - Math.max(0, s.life / s.maxLife);
      const scale = 1 + t * s.maxRadius;
      s.mesh.scale.setScalar(scale);
      (s.mesh.material as THREE.MeshBasicMaterial).opacity = (1 - t) * 0.9;
      if (s.life <= 0) {
        this.scene.remove(s.mesh);
        s.mesh.geometry.dispose();
        this.shockwaves.splice(i, 1);
      }
    }

    for (let i = this.telegraphs.length - 1; i >= 0; i--) {
      const tg = this.telegraphs[i];
      tg.life -= dt;
      const pulse = 0.5 + 0.5 * Math.sin(this.elapsed * 22);
      (tg.mesh.material as THREE.MeshBasicMaterial).opacity = 0.45 + pulse * 0.45;
      if (tg.life <= 0) {
        if (tg.kind === 'meteor') {
          this.spawnShockwave(tg.pos, tg.radius * 1.4, 0xfb923c, 0.45);
          this.spawnBurst(tg.pos, 22, 0xf97316, 11, 1.25, -8, 0.55);
          this.applyExplosionDamage(tg.pos, tg.radius, 18, 12, 'fire', false);
          this.sound.playExplosion(0.8);
          this.trauma = Math.min(1, this.trauma + 0.28);
        }
        this.scene.remove(tg.mesh);
        tg.mesh.geometry.dispose();
        this.telegraphs.splice(i, 1);
      }
    }

    // Active Small Magic VFX (magic circles, Gaze eyes, Doom eclipse, Rift chasm, Zenith sun, mushroom clouds)
    for (let i = this.activeMagicFx.length - 1; i >= 0; i--) {
      const fx = this.activeMagicFx[i];
      fx.life -= dt;
      const frac = Math.max(0, fx.life / fx.maxLife);
      if (fx.spinY) fx.obj.rotation.y += fx.spinY * dt;
      if (fx.spinZ) fx.obj.rotation.z += fx.spinZ * dt;
      if (fx.riseSpeed) fx.obj.position.y += fx.riseSpeed * dt;
      if (fx.growRate) {
        const s = Math.max(0.08, fx.obj.scale.x + fx.growRate * dt);
        fx.obj.scale.setScalar(s);
      }
      if (fx.fade) {
        fx.obj.traverse((child) => {
          if (child instanceof THREE.Mesh && child.material instanceof THREE.Material && 'opacity' in child.material) {
            const mat = child.material as THREE.MeshBasicMaterial;
            if (mat.transparent) mat.opacity = Math.min(mat.opacity, frac * 1.4);
          }
        });
      }
      if (fx.life <= 0) {
        this.scene.remove(fx.obj);
        this.activeMagicFx.splice(i, 1);
      }
    }

    // Delayed Nadir meteor impact after skyward launch
    if (this.nadirDiveTimer > 0) {
      this.nadirDiveTimer -= dt;
      if (this.nadirDiveTimer <= 0) {
        const gt = this.nadirDiveTarget;
        const mushroom = createExplosionMushroom(0x38bdf8);
        mushroom.position.copy(gt);
        this.spawnMagicFx(mushroom, 2.2, { riseSpeed: 2.0, growRate: 0.48 });
        this.spawnShockwave(gt, 20, 0x38bdf8, 0.78);
        this.spawnShockwave(gt, 14, 0xf97316, 0.62);
        this.spawnBurst(gt, 48, 0x38bdf8, 22, 1.6, -10, 0.95);
        this.applyExplosionDamage(gt, 15, 105, 40, 'fire', true);
        this.sound.playExplosion(1.3);
        this.trauma = Math.min(1, this.trauma + 0.85);
      }
    }

    // Smooth atmospheric sky mood tinting for Purple, Zeus's Spear, Shrine, Blue, Doom, Gaze, Rift
    if (this.skyMoodOverlay) {
      const mat = this.skyMoodOverlay.material as THREE.MeshBasicMaterial;
      if (this.skyMoodTimer > 0) {
        this.skyMoodTimer -= dt;
        mat.color.copy(this.skyMoodColor);
        mat.opacity = THREE.MathUtils.damp(mat.opacity, this.skyMoodStrength, 6.5, dt);
      } else {
        this.skyMoodStrength = 0;
        mat.opacity = THREE.MathUtils.damp(mat.opacity, 0, 3.2, dt);
      }
    }
  }

  private updateParticles(dt: number): void {
    let dirty = false;
    for (let i = 0; i < PARTICLE_POOL_SIZE; i++) {
      const p = this.particles[i];
      if (!p.active) continue;
      dirty = true;
      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
        _mat4.makeScale(0, 0, 0);
        this.particleMesh.setMatrixAt(i, _mat4);
        continue;
      }
      p.vel.y += p.gravity * dt;
      p.pos.addScaledVector(p.vel, dt);
      const t = p.life / p.maxLife;
      const s = p.size * t;
      _vec3D.set(s, s, s);
      _quat.identity();
      _mat4.compose(p.pos, _quat, _vec3D);
      this.particleMesh.setMatrixAt(i, _mat4);
      this.particleMesh.setColorAt(i, p.color);
    }
    if (dirty) {
      this.particleMesh.instanceMatrix.needsUpdate = true;
      if (this.particleMesh.instanceColor) this.particleMesh.instanceColor.needsUpdate = true;
    }
  }

  private updateGameplayCamera(dt: number): void {
    let dist = 7.4;
    let height = 3.6;
    let rightOffset = 1.45;
    if (this.cameraView === 'close') {
      dist = 4.9;
      height = 2.65;
      rightOffset = 1.15;
    } else if (this.cameraView === 'panoramic') {
      dist = 14.5;
      height = 7.8;
      rightOffset = 0;
    }

    const forwardX = -Math.sin(this.playerYaw);
    const forwardZ = -Math.cos(this.playerYaw);
    const rightX = Math.cos(this.playerYaw);
    const rightZ = -Math.sin(this.playerYaw);

    const desiredPos = _vec3A.set(
      this.playerPos.x - forwardX * dist + rightX * rightOffset,
      this.playerPos.y + height + Math.sin(this.playerPitch) * dist * 0.45,
      this.playerPos.z - forwardZ * dist + rightZ * rightOffset,
    );
    const floorClearance = getGroundHeight(desiredPos.x, desiredPos.z) + 1.0;
    if (desiredPos.y < floorClearance) desiredPos.y = floorClearance;

    const desiredLook = _vec3B.set(
      this.playerPos.x + forwardX * 14,
      this.playerPos.y + 1.95 - this.playerPitch * 8,
      this.playerPos.z + forwardZ * 14,
    );

    const damp = 1 - Math.exp(-10 * dt);
    this.camCurrentPos.lerp(desiredPos, damp);
    this.camCurrentLook.lerp(desiredLook, damp);
    this.camera.position.copy(this.camCurrentPos);
    this.camera.lookAt(this.camCurrentLook);

    if (this.fovKick > 0.05) {
      this.fovKick *= Math.exp(-4.5 * dt);
      const nextFov = this.baseFov + this.fovKick;
      if (Math.abs(this.camera.fov - nextFov) > 0.05) {
        this.camera.fov = nextFov;
        this.camera.updateProjectionMatrix();
      }
    } else if (this.camera.fov !== this.baseFov) {
      this.fovKick = 0;
      this.camera.fov = this.baseFov;
      this.camera.updateProjectionMatrix();
    }
  }

  public getSnapshot(): HudSnapshot {
    const cooldownFracs = getInitialCooldowns();
    SPELLS.forEach((s) => {
      cooldownFracs[s.id] = s.cooldown > 0 ? Math.min(1, this.cooldowns[s.id] / s.cooldown) : 0;
    });

    return {
      state: this.state,
      mode: this.mode,
      outcome: this.outcome,
      deck: this.deck,
      activeSpell: this.activeSpell,
      smallMagicRibbon: [...this.smallMagicRibbon],
      activeSmallMagicIndex: this.activeSmallMagicIndex,
      smallMagicCooldown:
        this.smallMagicMaxCooldown > 0 ? Math.min(1, this.smallMagicCooldown / this.smallMagicMaxCooldown) : 0,
      omnigodLoadout: [...this.omnigodLoadout],
      activeOmnigodIndex: this.activeOmnigodIndex,
      omnigodCooldown: this.omnigodMaxCooldown > 0 ? Math.min(1, this.omnigodCooldown / this.omnigodMaxCooldown) : 0,
      cursorUnlocked: this.cursorUnlocked,
      transformationPhase: this.transformationPhase,
      screenFlashColor: this.screenFlashColor,
      screenFlashSeq: this.screenFlashSeq,
      timeStopActive: this.timeStopTimer > 0,
      chargeRatio: this.isCharging
        ? this.deck === 'smallmagic'
          ? Math.min(1, this.chargeSeconds / 0.85)
          : this.deck === 'omnigod'
            ? Math.min(1, this.chargeSeconds / 0.9)
            : getChargeRatio(this.chargeSeconds, SPELL_MAP[this.activeSpell].maxChargeTime)
        : 0,
      playerHp: Math.round(this.playerHp),
      playerMaxHp: this.playerMaxHp,
      enemyName: this.enemyName,
      enemyHp: Math.round(this.enemyHp),
      enemyMaxHp: this.enemyMaxHp,
      enemyPhase: this.enemyPhase,
      score: Math.round(this.score),
      bestScore: Math.round(this.bestScore),
      comboCount: this.comboCount,
      comboLabel: this.comboDisplayTimer > 0 ? this.comboLabel : '',
      domainActive: this.domainActive,
      domainKind: this.domainKind,
      domainIntroProgress: this.domainActive
        ? Math.min(1, 1 - this.domainIntroTimer / this.domainIntroDuration)
        : 0,
      monstersDefeated: this.monstersDefeated,
      monstersAlive: this.monsters.filter((m) => m.alive).length,
      destroyedBlocks: this.blocks.filter((b) => !b.intact).length,
      totalBlocks: this.blocks.length,
      activeFires: this.groundPatches.filter((g) => g.kind === 'fire' || g.kind === 'amaterasu').length,
      frozenPatches: this.groundPatches.filter((g) => g.kind === 'ice').length + (this.waterFrozen ? 1 : 0),
      elapsedSeconds: this.runElapsed,
      damageTaken: Math.round(this.damageTaken),
      cameraView: this.cameraView,
      muted: this.sound.isMuted(),
      showControlsHint: this.showControlsHint,
      spellbookOpen: this.spellbookOpen,
      wardActive: this.wardActive,
      rewindActive: this.rewindActive,
      pointerLocked: this.pointerLocked,
      cooldowns: cooldownFracs,
      quickWallCooldown: this.quickWallCooldown,
      explosionCooldown: this.explosionCooldown,
      lastSpellCast: this.lastSpellCast,
      playerPos: { x: Math.round(this.playerPos.x * 10) / 10, y: Math.round(this.playerPos.y * 10) / 10, z: Math.round(this.playerPos.z * 10) / 10 },
      fps: Math.round(this.fpsSamples),
    };
  }

  private emitHud(): void {
    this.callbacks.onHudUpdate(this.getSnapshot());
  }

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    window.clearTimeout(this.frameId);
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('blur', this.handleBlur);
    window.removeEventListener('wheel', this.handleWheel);
    window.removeEventListener('mouseup', this.handleMouseUp);
    window.removeEventListener('mousemove', this.handleMouseMove);
    document.removeEventListener('mouseleave', this.handleMouseLeave);
    document.removeEventListener('visibilitychange', this.handleVisibilityChange);
    document.removeEventListener('pointerlockchange', this.handlePointerLockChange);
    this.renderer.domElement.removeEventListener('mousedown', this.handleMouseDown);
    this.renderer.domElement.removeEventListener('contextmenu', this.handleContextMenu);
    this.resizeObserver?.disconnect();
    this.renderer.dispose();
    if (this.renderer.domElement.parentElement === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}

function chargeBias(seconds: number): number {
  return Math.min(1, seconds / 1.2);
}
