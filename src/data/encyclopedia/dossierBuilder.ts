import { AnimeUniverseId, OMNIGOD_ABILITIES, OmnigodAbility, UNIVERSES } from '../omnigod';
import { BLEACH_DOSSIERS } from './bleach';
import {
  AbilityDossier,
  AbilityRatings,
  DossierCategoryTag,
  YouTubeRef,
} from './types';

const ANIME_TITLES: Record<AnimeUniverseId, string> = {
  bleach: 'Bleach / TYBW',
  naruto: 'Naruto & Boruto',
  jjk: 'Jujutsu Kaisen',
  chainsaw: 'Chainsaw Man',
  onepiece: 'One Piece',
  jojo: "JoJo's Bizarre Adventure",
  dragonball: 'Dragon Ball Super / Z',
};

const JAPANESE_NAMES: Record<string, string> = {
  bl_almighty: '全知全能',
  bl_ichimonji: '一文字',
  bl_kyoka: '鏡花水月',
  bl_antithesis: '完全反立',
  bl_miracle: '奇跡',
  bl_balance: '世界調和',
  bl_visionary: '夢想家',
  bl_xaxis: '万物貫通',
  bl_zanka: '残火の太刀',
  bl_katen: '花天狂骨枯松心中',
  bl_kenpachi: '卍解・更木剣八',
  bl_hyorinmaru: '大紅蓮氷輪丸',
  nb_omnipotence: '全能 (しんじゅつ)',
  nb_reflection: '反射',
  nb_senrigan: '千里眼',
  nb_amenominaka: '天之御中',
  nb_sukunahikona: '少名毘古那',
  nb_daikokuten: '大黒天',
  nb_baryon: '重粒子モード',
  nb_amenotejikara: '天手力',
  nb_limbo: '輪墓・辺獄',
  nb_kamui: '神威',
  nb_tsukuyomi: '無限月読',
  nb_absorption: 'チャクラ吸収',
  nb_sixpaths: 'ペイン六道',
  nb_susanoo: '完成体須佐能乎',
  nb_koto: '別天神',
  jjk_limitless: '無下限呪術',
  jjk_sixeyes: '六眼',
  jjk_purple: '虚式「茈」',
  jjk_shrine: '御廚子',
  jjk_wcs: '世界を断つ斬撃',
  jjk_comedian: '超人 (コメディアン)',
  jjk_mahoraga: '八握剣異戒神将魔虚羅',
  jjk_copy: '模倣 (コピー)',
  jjk_csm: '呪霊操術',
  jjk_mahito: '無為転変',
  jjk_yuki: '星の怒り',
  jjk_hakari: '坐殺博徒',
  jjk_jacob: '邪去侮の梯子',
  jjk_construction: '構築術式',
  jjk_void: '無量空処',
  jjk_ms: '伏魔御廚子',
  op_gear5: 'ギア5 (太陽の神ニカ)',
  op_bajrang: '猿神銃 (バジュラング・ガン)',
  op_gatling: 'ゴムゴムのジェットガトリング',
  jj_ger: 'ゴールド・エクスペリエンス・レクイエム',
  jj_wou: 'ワンダー・オブ・U',
  jj_mih: 'メイド・イン・ヘブン',
  jj_twoh: 'ザ・ワールド・オーバー・ヘブン',
  jj_sp: 'スタープラチナ',
  jj_kc: 'キング・クリムゾン',
  jj_heavensdoor: 'ヘブンズ・ドアー',
  jj_btd: 'バイツァ・ダスト',
  jj_thehand: 'ザ・ハンド',
  db_zeno: '全王の消去',
  db_hakai: '破壊 (ハカイ)',
  db_mui: '身勝手の極意 (極)',
  db_ue: '我儘の極意',
  db_timeskip: '時飛ばし',
  db_soulpunisher: 'ソウルパニッシャー',
};

function makeSearchRefs(ab: OmnigodAbility): YouTubeRef[] {
  const anime = ANIME_TITLES[ab.universe];
  const q = (extra: string) =>
    `https://www.youtube.com/results?search_query=${encodeURIComponent(`${ab.originalName} ${ab.owner} ${anime} ${extra}`)}`;
  return [
    { kind: 'مشهد الأنمي', label: `مشهد ${ab.originalName} (${ab.owner})`, url: q('scene'), sourceTag: 'بحث YouTube موثوق' },
    { kind: 'شرح التقنية', label: `شرح آلية ${ab.originalName}`, url: q('explained'), sourceTag: 'بحث YouTube موثوق' },
    { kind: 'تحليل الأنيميشن', label: `تحليل أنيميشن ومؤثرات ${ab.originalName}`, url: q('animation'), sourceTag: 'بحث YouTube موثوق' },
    { kind: 'أفضل معركة', label: `أفضل قتال لـ ${ab.owner}`, url: q('fight'), sourceTag: 'بحث YouTube موثوق' },
  ];
}

function getTags(ab: OmnigodAbility): DossierCategoryTag[] {
  const tags: DossierCategoryTag[] = [];
  if (ab.category === 'offensive') tags.push('هجومية', 'جسدية');
  else if (ab.category === 'defensive') tags.push('دفاعية');
  else if (ab.category === 'mental') tags.push('عقلية', 'إيقاف أو تغيير القوانين');
  else tags.push('زمنية', 'مكانية', 'تدمير الواقع');

  if (ab.universe === 'bleach') tags.push('روحية');
  if (ab.id.includes('zanka') || ab.id.includes('hyorin') || ab.id.includes('lightning') || ab.id.includes('weather')) {
    tags.push('تحكم بالعناصر');
  }
  return Array.from(new Set(tags));
}

function getRatings(ab: OmnigodAbility): AbilityRatings {
  const base = ab.universe === 'dragonball' ? 9 : ab.category === 'cosmic' ? 9 : 8;
  return {
    offense: ab.category === 'defensive' ? Math.max(5, base - 2) : Math.min(10, base + (ab.category === 'offensive' ? 1 : 0)),
    defense: ab.category === 'defensive' ? 10 : ab.category === 'cosmic' ? 9 : 7,
    speed: ab.universe === 'dragonball' || ab.id.includes('mih') || ab.id.includes('sp') ? 10 : 8,
    range: ab.category === 'cosmic' ? 10 : ab.category === 'mental' ? 9 : 7,
    control: ab.category === 'mental' || ab.category === 'cosmic' ? 9 : 8,
    flexibility: ab.category === 'cosmic' ? 9 : 8,
    difficulty: ab.category === 'cosmic' ? 8 : 6,
    risk: ab.category === 'offensive' ? 6 : 4,
    rationale: `تقييم نسبي داخل نظام عالم ${ANIME_TITLES[ab.universe]} بالاعتماد على الفعالية القتالية الفعلية في العمل الأصلي وشروط التفعيل؛ المقارنات بين العوالم مشروطة بتوحيد أنظمة الطاقة.`,
  };
}

function buildDossier(ab: OmnigodAbility): AbilityDossier {
  if (BLEACH_DOSSIERS[ab.id]) {
    return { ...BLEACH_DOSSIERS[ab.id], isHandcraftedCanon: true };
  }

  const u = UNIVERSES.find((item) => item.id === ab.universe)!;
  const anime = ANIME_TITLES[ab.universe];
  const isNonCanonGame = Boolean(ab.canonNote?.includes('غير') || ab.id === 'jj_twoh');

  return {
    abilityId: ab.id,
    universe: ab.universe,
    englishName: ab.originalName,
    japaneseName: JAPANESE_NAMES[ab.id] ?? 'غير مؤكد / ترجمة إنجليزية معتمدة',
    arabicName: ab.evolvedNameAr,
    animeTitle: anime,
    character: ab.owner,
    tags: getTags(ab),
    tierInUniverse: ab.category === 'cosmic' ? 'قمة النظام (S+ / أسطورية)' : 'نخبة قتالية (S)',
    activationConditions: `وفق استخدام ${ab.owner} في ${anime}، تتطلب التقنية التوافق مع مصدر الطاقة الأصلي والتركيز/النية الملائمة لآليتها.`,
    knownLimits: ab.canonNote
      ? ab.canonNote
      : 'مقيّدة بقوانين وتكاليف الطاقة داخل عالمها الأصلي ولا يجب تعميمها كقوة بلا حدود خارج المعطيات الموثقة.',
    canonSourceRef: isNonCanonGame
      ? 'مظهر أساسي من لعبة رسمية (غير جزء من قصة المانجا/الأنمي الرئيسية)'
      : `موثقة في أحداث ${anime} (الأنمي / المانجا)`,
    animeMangaDiff: 'تبرز الأنميات عادةً الإضاءة والحركة الصوتية بشكل أوسع مقارنةً بالمانجا؛ أي تفاصيل لونية غير موثقة في الأنمي تُعد تصوراً إبداعياً مقترحاً.',
    animationStages: [
      { stage: 1, title: 'التفعيل', titleEn: 'Activation', description: `يتهيأ ${ab.owner} لتنفيذ ${ab.originalName} بحركة مألوفة في أسلوبه القتالي مع تركيز الطاقة في البداية.`, isCanonical: true },
      { stage: 2, title: 'تجميع الطاقة', titleEn: 'Energy Build-up', description: `تتجمع الهالة الأساسية بلونها المميز (تصور إبداعي مستوحى من طابع ${u.name}: ${u.accent}) مع تغيّر إضاءة المشهد المحيط.`, isCanonical: false },
      { stage: 3, title: 'التأثير الأساسي', titleEn: 'Main Effect', description: `${ab.originalMechanism}`, isCanonical: true },
      { stage: 4, title: 'الاصطدام', titleEn: 'Impact', description: 'إطارات صدمة (Impact Frames) عالية التباين توضح لحظة خرق الدفاع أو فرض قانون التقنية على الهدف.', isCanonical: false },
      { stage: 5, title: 'ما بعد التأثير', titleEn: 'Aftermath', description: 'انقشاع تدريجي للهالة مع إظهار أثرها الفعلي على البيئة أو حالة الخصم دون مبالغة تتجاوز العمل الأصلي.', isCanonical: true },
    ],
    production: {
      characterAnimation: `حركة شخصية مميزة تعكس أسلوب ${ab.owner} القتالي (ثابت وهادئ للقدرات المفاهيمية، ديناميكي وسريع للقتال القريب).`,
      fx2D: 'مؤثرات طاقة مرسومة يدوياً (2D FX) لحدود الضربة وشظايا الصدمة.',
      fx3D: 'طبقات كاميرا ثلاثية الأبعاد (3D Compositing) فقط عند إظهار تشوه المكان أو المباني المدمرة.',
      particles: 'ذرات ضوئية وغبار محيط يعكس طبيعة البيئة الأصلية.',
      energyTrails: 'مسارات حركة واضحة تتبع اتجاه القوة بسرعة الإطلاق.',
      lightingGlow: 'تباين لوني بين بؤرة التقنية والخلفية لتعزيز الوضوح البصري.',
      cameraMovement: 'لقطة مقربة للتفعيل ثم اتساع سريع (Zoom Out) أو تتبع جانبي عند الإطلاق.',
      motionBlur: 'تمويه حركة موجه على الأطراف أو المقذوفات السريعة.',
      impactFrames: '1–2 إطار أبيض وأسود/عالي التباين لحظة الاصطدام الرئيسي.',
      screenShake: 'اهتزاز خفيف إلى قوي يتناسب مع الكتلة الفعلية للتقنية.',
      backgroundDistortion: 'تموج هوائي أو تغير لوني مؤقت لإبراز هيبة اللحظة.',
      soundDesign: 'طبقات صوتية تجمع بين مؤثر التفعيل المميز، الصدمة الرئيسية، والصدى الخافت بعد الانتهاء.',
      colorGrading: `لوحة لونية إبداعية مستلهمة من ${u.name} (لون التمييز داخل اللعبة: ${u.accent}).`,
      canonNote: 'الأوصاف التقنية لإعادة إنتاج المشهد هي تصور إخراجي مقترح؛ التزم بمشاهد العمل الأصلي لتوثيق الألوان الدقيقة.',
    },
    damage: {
      damageType: ab.originalMechanism,
      nature: ab.category === 'mental' ? 'عقلي / إدراكي' : ab.category === 'cosmic' ? 'زمني / مكاني / سببي' : ab.category === 'defensive' ? 'وقائي / رد فعل' : 'جسدي / طاقوي',
      targetScope: ab.category === 'cosmic' ? 'هدف واحد إلى نطاق واسع حسب الشروط' : 'هدف واحد إلى مجموعة قريبة',
      destructiveTier: 'تُقيّم وفق الإنجازات الفعلية فقط في المانجا والأنمي دون تضخيم نظري.',
      verifiedFeatNote: `تستند قوتها إلى استخدامات ${ab.owner} الفعلية في ${anime}.`,
      range: ab.category === 'cosmic' || ab.category === 'mental' ? 'متوسط إلى واسع جداً' : 'قريب إلى متوسط',
      duration: 'يتفاوت بين لحظي ومستمر حسب استمرار طاقة المستخدم.',
      timing: ab.category === 'offensive' ? 'مباشر' : 'تأثير شرطي',
      reversible: ab.category === 'cosmic' ? 'بالغ الصعوبة ما لم توجد قدرة سببية أعلى' : 'ممكن بتدخل قدرات الشفاء أو الإبطال',
      bypassesDefense: ab.category === 'cosmic' || ab.category === 'mental' ? 'نعم غالباً ضد الدفاعات المادية العادية' : 'يعتمد على فرق الطاقة والتوقيت',
      ineffectiveWhen: 'تضعف أمام الخصوم الذين يمتلكون إبطالاً مباشراً أو يدركون شروطها ويستهدفون نافذة التفعيل.',
    },
    usage: {
      activationStyle: `كما ظهر من ${ab.owner} بأسلوب يتوافق مع طبيعة ${anime}.`,
      fightingStyle: ab.category === 'defensive' ? 'تكتيكي دفاعي يعتمد على التوقيت واستدراج الخصم.' : 'هجومي حاسم يستغل عامل المفاجأة وتراكم الضغط.',
      requiresIncantation: 'غير مؤكد لكافة الحالات؛ يختلف حسب المشهد.',
      offense: ab.originalMechanism,
      defense: ab.category === 'defensive' ? 'تحويل أو صد الضربات القادمة مباشرة.' : 'ردع الخصم أو فرض إيقاع يمنعه من الهجوم.',
      evasion: 'توظيف التوقيت والمسافة لتفادي الضربات المضادة.',
      combos: `يمكن دمجها مع قدرات عالم ${u.name} الأخرى لتقليل نقاط الضعف.`,
      famousScenes: `المواجهات الحاسمة لـ ${ab.owner} داخل ${anime}.`,
      amateurMistakes: 'إطلاق التقنية دون حساب استهلاك الطاقة أو تجاهل معرفة الخصم بحدودها.',
    },
    prosCons: {
      pros: [ab.originalMechanism, 'فعالية تكتيكية واضحة داخل عالمها الأصلي', 'قابلية عالية للتكامل مع قدرات أخرى في المختبر'],
      cons: ['خاضعة لقيود الطاقة والتوقيت في عملها الأصلي', 'قد تُقاوَم بقدرات إبطال أو ذكاء تكتيكي', 'المقارنة خارج عالمها تتطلب توحيد افتراضات الطاقة'],
    },
    battles: [
      {
        scene: `ظهور رئيسي لـ ${ab.owner} في ${anime}`,
        opponent: 'خصم رئيسي داخل نفس القصة',
        usage: `تفعيل ${ab.originalName} وفق آليتها الأصلية`,
        outcome: 'أظهرت فعالية بارزة أو كشفت حدودها التكتيكية في سياق القتال الأصلي',
        result: 'نجحت',
        why: 'الاستغلال الصحيح لشروط القدرة وفارق التوقيت',
        sourceType: isNonCanonGame ? 'لعبة (غير أساسي / Non-Canon)' : 'أنمي ومانجا',
      },
    ],
    ratings: getRatings(ab),
    upgrade: {
      newName: ab.evolvedName,
      newNameAr: `${ab.evolvedNameAr} (تطوير تخيلي)`,
      visualDesign: `تصميم متطور بهالة ${u.accent} وحلقات طاقة مركبة تحيط بالمستخدم.`,
      upgradedAnimation: 'انتقال أسرع بين مراحل التفعيل والإطلاق مع تشوه مكاني أوضح.',
      strongerEffect: ab.evolvedMechanism,
      extraUses: 'توسيع الاستخدام ليشمل الدفاع والهجوم المتزامن.',
      defensiveUpgrade: 'تعزيز الاستجابة التلقائية أمام الضربات المفاجئة.',
      offensiveUpgrade: 'رفع النفاذية وتقليل نافذة تفادي الخصم.',
      newDrawbacks: 'تكلفة طاقة أعلى وإجهاد تركيزي أكبر — نسخة تخيلية غير رسمية.',
    },
    suggestedFusionPartner: 'تقنية مكملة من عالم آخر (راجع المجلد الثامن)',
    cinematicDurationSec: 11,
    cinematicShots: [
      { timeRange: '00:00–00:03', shotTitle: 'التحضير والنية', camera: 'لقطة مقربة', action: `تركيز ${ab.owner} قبل إطلاق ${ab.originalName}`, fx: `توهج خافت بلون ${u.accent}`, audio: 'انخفاض صوت الخلفية' },
      { timeRange: '00:03–00:07', shotTitle: 'التنفيذ الرئيسي', camera: 'تتبع ديناميكي سريع', action: ab.originalMechanism, fx: 'مؤثرات 2D/3D متناسقة مع الطاقة', audio: 'مؤثر إطلاق مميز' },
      { timeRange: '00:07–00:11', shotTitle: 'النتيجة والأثر', camera: 'اتساع بطيء للعدسة', action: 'تتجلى نتيجة الهجوم أو الدفاع بوضوح', fx: 'انقشاع تدريجي للجزيئات', audio: 'صدى نهائي عميق' },
    ],
    references: makeSearchRefs(ab),
    isHandcraftedCanon: false,
  };
}

export const ALL_DOSSIERS: readonly AbilityDossier[] = OMNIGOD_ABILITIES.map(buildDossier);

export const DOSSIER_BY_ID: Readonly<Record<string, AbilityDossier>> = ALL_DOSSIERS.reduce(
  (acc, d) => {
    acc[d.abilityId] = d;
    return acc;
  },
  {} as Record<string, AbilityDossier>,
);

export function getDossiersByUniverse(universeId: AnimeUniverseId): AbilityDossier[] {
  return ALL_DOSSIERS.filter((d) => d.universe === universeId);
}
