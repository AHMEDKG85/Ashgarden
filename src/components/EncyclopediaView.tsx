import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  Clapperboard,
  ExternalLink,
  Film,
  Flame,
  Info,
  Layers,
  Shield,
  Sparkles,
  Swords,
  Zap,
} from 'lucide-react';
import { AnimeUniverseId } from '../data/omnigod';
import { getDossiersByUniverse } from '../data/encyclopedia/dossierBuilder';
import { AbilityDossier } from '../data/encyclopedia/types';
import { CINEMATIC_SCENES, FLAGSHIP_FUSIONS, VOLUMES_META } from '../data/encyclopedia/volumes';

interface EncyclopediaViewProps {
  equippedLoadout: string[];
  onEquipAbility?: (abilityId: string, castNow?: boolean) => void;
  onEquipUniverse?: (universeId: AnimeUniverseId) => void;
}

const STAT_LABELS: Array<{ key: keyof AbilityDossier['ratings']; label: string; color: string }> = [
  { key: 'offense', label: 'القوة الهجومية', color: '#f87171' },
  { key: 'defense', label: 'القوة الدفاعية', color: '#38bdf8' },
  { key: 'speed', label: 'السرعة', color: '#34d399' },
  { key: 'range', label: 'المدى', color: '#fbbf24' },
  { key: 'control', label: 'التحكم', color: '#c084fc' },
  { key: 'flexibility', label: 'المرونة', color: '#f472b6' },
  { key: 'difficulty', label: 'صعوبة الاستخدام', color: '#fb923c' },
  { key: 'risk', label: 'مستوى المخاطرة', color: '#ef4444' },
];

export const EncyclopediaView: React.FC<EncyclopediaViewProps> = ({
  equippedLoadout,
  onEquipAbility,
  onEquipUniverse,
}) => {
  const [volumeId, setVolumeId] = useState<AnimeUniverseId | 'fusions' | 'scenes'>('bleach');
  const [selectedAbilityId, setSelectedAbilityId] = useState<string | null>('bl_almighty');

  const activeVolume = VOLUMES_META.find((v) => v.id === volumeId) ?? VOLUMES_META[0];
  const universeDossiers = useMemo(() => {
    if (volumeId === 'fusions' || volumeId === 'scenes') return [];
    return getDossiersByUniverse(volumeId);
  }, [volumeId]);

  const activeDossier = useMemo(() => {
    if (universeDossiers.length === 0) return null;
    return universeDossiers.find((d) => d.abilityId === selectedAbilityId) ?? universeDossiers[0];
  }, [universeDossiers, selectedAbilityId]);

  const handleSelectVolume = (id: AnimeUniverseId | 'fusions' | 'scenes') => {
    setVolumeId(id);
    if (id !== 'fusions' && id !== 'scenes') {
      const list = getDossiersByUniverse(id);
      setSelectedAbilityId(list[0]?.abilityId ?? null);
    } else {
      setSelectedAbilityId(null);
    }
  };

  return (
    <div className="space-y-4">
      {/* 9-Volume Selector Strip */}
      <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-1.5">
        {VOLUMES_META.map((v) => {
          const active = v.id === volumeId;
          return (
            <button
              key={v.id}
              type="button"
              onClick={() => handleSelectVolume(v.id)}
              className="p-2 rounded-sm border text-center cursor-pointer transition-colors"
              style={
                active
                  ? { backgroundColor: `${v.accent}28`, borderColor: v.accent, color: '#fff7dc' }
                  : { backgroundColor: '#121629', borderColor: '#c8b28233', color: '#d8cfa8' }
              }
            >
              <div className="text-[10px] font-bold" style={{ color: v.accent }}>
                مجلد {v.volumeNumber}
              </div>
              <div className="text-[10px] font-semibold truncate">
                {v.id === 'fusions'
                  ? 'الدمج'
                  : v.id === 'scenes'
                    ? 'السينما'
                    : v.id === 'onepiece'
                      ? 'One Piece'
                      : v.id === 'dragonball'
                        ? 'Dragon Ball'
                        : v.id === 'chainsaw'
                          ? 'Chainsaw'
                          : v.id === 'naruto'
                            ? 'Naruto'
                            : v.id === 'jjk'
                              ? 'JJK'
                              : v.id === 'jojo'
                                ? 'JoJo'
                                : 'Bleach'}
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Volume Header */}
      <div
        className="rounded-md border p-4 space-y-1.5"
        style={{
          backgroundColor: '#161b33',
          borderColor: `${activeVolume.accent}66`,
        }}
      >
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div>
            <h3 className="text-base sm:text-lg font-bold" style={{ color: activeVolume.accent }}>
              {activeVolume.titleAr}
            </h3>
            <div className="text-xs text-[#e0d8be]/80" dir="ltr">
              {activeVolume.titleEn}
            </div>
          </div>
          {onEquipUniverse && volumeId !== 'fusions' && volumeId !== 'scenes' && (
            <button
              type="button"
              onClick={() => onEquipUniverse(volumeId)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-[#fde047] hover:bg-[#fef08a] text-[#1a1204] text-xs font-bold cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>تجهيز 9 قدرات من هذا المجلد</span>
            </button>
          )}
        </div>
        <p className="text-xs sm:text-sm text-[#f4e8c4]/90 leading-relaxed">{activeVolume.summary}</p>
        <div className="flex items-start gap-1.5 text-[11px] text-[#bae6fd]/90 pt-1">
          <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#38bdf8]" />
          <span>افتراض المقارنة: {activeVolume.comparisonAssumptions}</span>
        </div>
      </div>

      {/* VOLUME 8: COMBINED ABILITIES & FUSIONS */}
      {volumeId === 'fusions' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {FLAGSHIP_FUSIONS.map((f, idx) => (
            <div
              key={f.id}
              className="rounded-md border p-4 bg-[#171c33] space-y-2.5"
              style={{ borderColor: `${f.accent}70` }}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-sm font-bold" style={{ color: f.accent }}>
                    {f.isFlagship ? `★ دمج رئيسي #${idx + 1}` : `دمج أساسي`} · {f.newNameAr}
                  </div>
                  <div className="text-xs text-[#fff4d4] text-right" dir="ltr">
                    {f.newName}
                  </div>
                </div>
                <span className="text-[10px] px-2 py-0.5 rounded-sm bg-[#3b1c4a] border border-[#e879f9]/50 text-[#f5d0fe] shrink-0">
                  تخيلي Cross-Verse
                </span>
              </div>
              <div className="text-[11px] font-semibold text-[#fde68a] text-right" dir="ltr">
                {f.components.join('  +  ')}
              </div>
              <div className="space-y-1.5 text-xs text-[#e8e1c8] leading-relaxed">
                <p><strong className="text-[#fde68a]">التكامل: </strong>{f.synergy}</p>
                <p><strong className="text-[#c084fc]">شكل الأنيميشن: </strong>{f.animation}</p>
                <p><strong className="text-[#f87171]">التأثير الهجومي: </strong>{f.offense}</p>
                <p><strong className="text-[#38bdf8]">التأثير الدفاعي: </strong>{f.defense}</p>
                <p><strong className="text-[#fcd34d]">نقاط الضعف: </strong>{f.weaknesses}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* VOLUME 9: ULTIMATE CINEMATIC SCENES */}
      {volumeId === 'scenes' && (
        <div className="space-y-4">
          {CINEMATIC_SCENES.map((scene) => (
            <div
              key={scene.id}
              className="rounded-md border bg-[#151a30] p-4 space-y-3"
              style={{ borderColor: `${scene.accent}66` }}
            >
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <div>
                  <div className="flex items-center gap-2">
                    <Clapperboard className="w-4 h-4" style={{ color: scene.accent }} />
                    <h4 className="text-base font-bold text-[#fff7dc]">{scene.titleAr}</h4>
                    <span className="text-[11px] px-2 py-0.5 rounded-sm bg-[#0f1324] border border-[#c8b282]/35 text-[#fde68a]">
                      {scene.durationSec} ثانية
                    </span>
                  </div>
                  <div className="text-xs text-[#d8cfa8]/80 mt-0.5" dir="ltr">
                    {scene.titleEn}
                  </div>
                </div>
                {onEquipAbility && (
                  <button
                    type="button"
                    onClick={() => onEquipAbility(scene.abilityId, true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-[#fde047] hover:bg-[#fef08a] text-[#1a1204] text-xs font-bold cursor-pointer"
                  >
                    <Zap className="w-3.5 h-3.5" />
                    <span>جرّبها الآن في 3D</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs">
                <div className="p-2.5 rounded-sm bg-[#0f1324] border border-[#c8b282]/20">
                  <strong className="text-[#fde68a] block mb-0.5">قبل التفعيل</strong>
                  {scene.preActivation}
                </div>
                <div className="p-2.5 rounded-sm bg-[#0f1324] border border-[#c8b282]/20">
                  <strong className="text-[#7dd3fc] block mb-0.5">الموسيقى والصوتيات</strong>
                  {scene.musicAndSfx}
                </div>
                <div className="p-2.5 rounded-sm bg-[#0f1324] border border-[#c8b282]/20">
                  <strong className="text-[#c084fc] block mb-0.5">اللقطة النهائية</strong>
                  {scene.finalShot}
                </div>
              </div>

              <div className="overflow-x-auto rounded-sm border border-[#c8b282]/25">
                <table className="w-full text-right border-collapse text-xs">
                  <thead>
                    <tr className="bg-[#1b213d] text-[#fde68a]">
                      <th className="p-2">التوقيت</th>
                      <th className="p-2">اللقطة</th>
                      <th className="p-2">حركة الكاميرا</th>
                      <th className="p-2">الحركة</th>
                      <th className="p-2">المؤثرات</th>
                      <th className="p-2">الصوت</th>
                    </tr>
                  </thead>
                  <tbody>
                    {scene.shots.map((sh, i) => (
                      <tr key={i} className="border-t border-[#c8b282]/15 bg-[#121629]">
                        <td className="p-2 whitespace-nowrap font-bold tabular-nums" style={{ color: scene.accent }} dir="ltr">
                          {sh.timeRange}
                        </td>
                        <td className="p-2 font-semibold text-[#fff4d4] whitespace-nowrap">{sh.shotTitle}</td>
                        <td className="p-2 text-[#e0d8be]/90">{sh.camera}</td>
                        <td className="p-2 text-[#f4e8c4]">{sh.action}</td>
                        <td className="p-2 text-[#bae6fd]/90">{sh.fx}</td>
                        <td className="p-2 text-[#d8b4fe]/90">{sh.audio}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* VOLUMES 1–7: FULL 12-SECTION DOSSIER READER + UNIVERSE COMPARISON TABLE */}
      {volumeId !== 'fusions' && volumeId !== 'scenes' && activeDossier && (
        <div className="space-y-4">
          {/* Quick Ability Pill Strip + Main Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Left/Right Navigation Column of Abilities in this Volume */}
            <div className="lg:col-span-4 space-y-1.5 max-h-[560px] overflow-y-auto pl-1">
              {universeDossiers.map((d, idx) => {
                const selected = d.abilityId === activeDossier.abilityId;
                const equipped = equippedLoadout.includes(d.abilityId);
                return (
                  <button
                    key={d.abilityId}
                    type="button"
                    onClick={() => setSelectedAbilityId(d.abilityId)}
                    className={`w-full text-right p-2.5 rounded-sm border transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#252c4d] border-[#fde047]'
                        : 'bg-[#121629] border-[#c8b282]/25 hover:border-[#e6cf8b]/60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#fff4d4] truncate" dir="ltr">
                        {idx + 1}. {d.englishName}
                      </span>
                      <div className="flex items-center gap-1 shrink-0">
                        {d.isHandcraftedCanon && (
                          <span className="text-[9px] px-1.5 py-0.5 rounded-sm bg-[#1e3a2f] border border-[#34d399]/60 text-[#6ee7b7]">
                            تحليل موسّع
                          </span>
                        )}
                        {equipped && (
                          <Check className="w-3.5 h-3.5 text-[#4ade80]" />
                        )}
                      </div>
                    </div>
                    <div className="text-[11px] text-[#e0d8be]/80 truncate">
                      {d.character} · {d.arabicName}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Active 12-Section Full Technical Dossier */}
            <div className="lg:col-span-8 space-y-4">
              {/* 1. Identity Card */}
              <div className="rounded-md border border-[#fde047]/50 bg-[#171c33] p-4 space-y-3">
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div>
                    <div className="text-lg font-bold text-[#fde68a]" dir="ltr">
                      {activeDossier.englishName}
                    </div>
                    <div className="text-xs text-[#e9d5ff] font-medium">
                      {activeDossier.japaneseName} · {activeDossier.arabicName}
                    </div>
                    <div className="text-xs text-[#e0d8be]/85 mt-1">
                      {activeDossier.animeTitle} · <strong className="text-[#fff4d4]">{activeDossier.character}</strong>
                    </div>
                  </div>
                  {onEquipAbility && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onEquipAbility(activeDossier.abilityId, false)}
                        className="px-2.5 py-1.5 rounded-sm bg-[#23294a] hover:bg-[#313a66] border border-[#c8b282]/50 text-[#fff4d4] text-xs font-bold cursor-pointer"
                      >
                        {equippedLoadout.includes(activeDossier.abilityId) ? 'مُجهّزة ✓' : 'تجهيز للعب'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onEquipAbility(activeDossier.abilityId, true)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-sm bg-[#fde047] hover:bg-[#fef08a] text-[#1a1204] text-xs font-bold cursor-pointer"
                      >
                        <Zap className="w-3.5 h-3.5" />
                        <span>استخدم الآن</span>
                      </button>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {activeDossier.tags.map((tag) => (
                    <span
                      key={tag}
                      className="text-[10px] px-2 py-0.5 rounded-sm bg-[#0f1324] border border-[#c8b282]/35 text-[#fde68a]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 rounded-sm bg-[#0f1324] border border-[#c8b282]/20">
                    <strong className="text-[#fde68a] block">المستوى داخل عالمها</strong>
                    {activeDossier.tierInUniverse}
                  </div>
                  <div className="p-2.5 rounded-sm bg-[#0f1324] border border-[#c8b282]/20">
                    <strong className="text-[#7dd3fc] block">المصدر الموثق</strong>
                    {activeDossier.canonSourceRef}
                  </div>
                  <div className="p-2.5 rounded-sm bg-[#0f1324] border border-[#c8b282]/20">
                    <strong className="text-[#e9d5ff] block">شروط التفعيل</strong>
                    {activeDossier.activationConditions}
                  </div>
                  <div className="p-2.5 rounded-sm bg-[#0f1324] border border-[#c8b282]/20">
                    <strong className="text-[#fca5a5] block">الحدود المعروفة</strong>
                    {activeDossier.knownLimits}
                  </div>
                </div>
                <div className="text-[11px] text-[#fcd34d]/90 bg-[#3a280a]/45 border border-[#f59e0b]/40 rounded-sm px-2.5 py-1.5">
                  <strong>فرق الأنمي والمانجا:</strong> {activeDossier.animeMangaDiff}
                </div>
              </div>

              {/* 2. Animation Breakdown (5 Stages) */}
              <div className="rounded-md border border-[#c084fc]/40 bg-[#171c33] p-4 space-y-2.5">
                <div className="flex items-center gap-2 text-sm font-bold text-[#e9d5ff]">
                  <Film className="w-4 h-4" />
                  <span>تحليل الأنيميشن — المراحل الخمس (Animation Breakdown)</span>
                </div>
                <div className="space-y-2">
                  {activeDossier.animationStages.map((st) => (
                    <div
                      key={st.stage}
                      className="p-2.5 rounded-sm bg-[#0f1324] border border-[#c084fc]/25 flex items-start gap-2.5 text-xs"
                    >
                      <span className="w-6 h-6 rounded-full bg-[#c084fc]/25 border border-[#c084fc]/60 text-[#f3e8ff] font-bold flex items-center justify-center shrink-0">
                        {st.stage}
                      </span>
                      <div className="flex-1 space-y-0.5">
                        <div className="flex items-center gap-2 flex-wrap">
                          <strong className="text-[#fff4d4]">
                            {st.title} <span className="text-[#c084fc] font-normal">({st.titleEn})</span>
                          </strong>
                          <span
                            className={`text-[9px] px-1.5 py-0.2 rounded-sm border ${
                              st.isCanonical
                                ? 'bg-[#143025] border-[#34d399]/50 text-[#6ee7b7]'
                                : 'bg-[#36260d] border-[#fbbf24]/50 text-[#fde68a]'
                            }`}
                          >
                            {st.isCanonical ? 'موثق (Canon)' : 'تصور إبداعي'}
                          </span>
                        </div>
                        <p className="text-[#e0d8be]/95 leading-relaxed">{st.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 3. Animation Production Specs (13 Elements) */}
              <div className="rounded-md border border-[#38bdf8]/40 bg-[#141a30] p-4 space-y-2.5">
                <div className="flex items-center gap-2 text-sm font-bold text-[#7dd3fc]">
                  <Layers className="w-4 h-4" />
                  <span>التحليل الفني لصناعة الأنيميشن (13 عنصراً إنتاجياً)</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                  {[
                    ['Character Animation', activeDossier.production.characterAnimation],
                    ['2D Effects FX', activeDossier.production.fx2D],
                    ['3D Effects / Compositing', activeDossier.production.fx3D],
                    ['Particle Effects', activeDossier.production.particles],
                    ['Energy Trails', activeDossier.production.energyTrails],
                    ['Lighting & Glow', activeDossier.production.lightingGlow],
                    ['Camera Movement', activeDossier.production.cameraMovement],
                    ['Motion Blur', activeDossier.production.motionBlur],
                    ['Impact Frames', activeDossier.production.impactFrames],
                    ['Screen Shake', activeDossier.production.screenShake],
                    ['Background Distortion', activeDossier.production.backgroundDistortion],
                    ['Sound Design', activeDossier.production.soundDesign],
                    ['Color Grading', activeDossier.production.colorGrading],
                  ].map(([label, value]) => (
                    <div key={label} className="p-2 rounded-sm bg-[#0f1528] border border-[#38bdf8]/20">
                      <strong className="text-[#bae6fd] block" dir="ltr">{label}</strong>
                      <span className="text-[#e0eef8]/90">{value}</span>
                    </div>
                  ))}
                </div>
                <div className="text-[11px] text-[#bae6fd]/90 italic">
                  ملاحظة توثيق: {activeDossier.production.canonNote}
                </div>
              </div>

              {/* 4. Damage & Destructive Analysis */}
              <div className="rounded-md border border-[#f87171]/40 bg-[#1c1528] p-4 space-y-2">
                <div className="flex items-center gap-2 text-sm font-bold text-[#fca5a5]">
                  <Flame className="w-4 h-4" />
                  <span>تحليل الضرر والقوة التدميرية (دون مبالغة)</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <div><strong className="text-[#fca5a5]">نوع الضرر: </strong>{activeDossier.damage.damageType}</div>
                  <div><strong className="text-[#fca5a5]">طبيعته: </strong>{activeDossier.damage.nature}</div>
                  <div><strong className="text-[#fca5a5]">نطاق الهدف: </strong>{activeDossier.damage.targetScope}</div>
                  <div><strong className="text-[#fca5a5]">السقف التدميري: </strong>{activeDossier.damage.destructiveTier}</div>
                  <div><strong className="text-[#fca5a5]">الإنجاز الموثق: </strong>{activeDossier.damage.verifiedFeatNote}</div>
                  <div><strong className="text-[#fca5a5]">المدى والاستمرار: </strong>{activeDossier.damage.range} · {activeDossier.damage.duration}</div>
                  <div><strong className="text-[#fca5a5]">التوقيت: </strong>{activeDossier.damage.timing}</div>
                  <div><strong className="text-[#fca5a5]">القابلية للعلاج/العكس: </strong>{activeDossier.damage.reversible}</div>
                  <div><strong className="text-[#fca5a5]">اختراق الدفاع: </strong>{activeDossier.damage.bypassesDefense}</div>
                  <div><strong className="text-[#fca5a5]">متى تكون غير فعالة: </strong>{activeDossier.damage.ineffectiveWhen}</div>
                </div>
              </div>

              {/* 5, 6 & 7: Original Usage, Pros/Cons, Battle Examples */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="rounded-md border border-[#c8b282]/35 bg-[#171c33] p-3.5 space-y-1.5 text-xs">
                  <div className="font-bold text-[#fde68a] flex items-center gap-1.5">
                    <Swords className="w-4 h-4" />
                    <span>استخدام الشخصية الأصلية</span>
                  </div>
                  <p><strong>التفعيل:</strong> {activeDossier.usage.activationStyle}</p>
                  <p><strong>الأسلوب القتالي:</strong> {activeDossier.usage.fightingStyle}</p>
                  <p><strong>الهجوم:</strong> {activeDossier.usage.offense}</p>
                  <p><strong>الدفاع / المراوغة:</strong> {activeDossier.usage.defense} · {activeDossier.usage.evasion}</p>
                  <p><strong>خطأ غير المحترفين:</strong> {activeDossier.usage.amateurMistakes}</p>
                </div>

                <div className="rounded-md border border-[#c8b282]/35 bg-[#171c33] p-3.5 space-y-2 text-xs">
                  <div className="font-bold text-[#7dd3fc] flex items-center gap-1.5">
                    <Shield className="w-4 h-4" />
                    <span>المميزات والعيوب</span>
                  </div>
                  <div>
                    <strong className="text-[#4ade80]">المميزات:</strong>
                    <ul className="list-disc pr-4 space-y-0.5 mt-0.5">
                      {activeDossier.prosCons.pros.map((p, i) => <li key={i}>{p}</li>)}
                    </ul>
                  </div>
                  <div>
                    <strong className="text-[#f87171]">العيوب والقيود:</strong>
                    <ul className="list-disc pr-4 space-y-0.5 mt-0.5">
                      {activeDossier.prosCons.cons.map((c, i) => <li key={i}>{c}</li>)}
                    </ul>
                  </div>
                </div>
              </div>

              {/* 7. Real Battles */}
              <div className="rounded-md border border-[#c8b282]/35 bg-[#171c33] p-4 space-y-2">
                <div className="text-sm font-bold text-[#fde68a]">أمثلة قتالية حقيقية (مفصولة المصدر)</div>
                <div className="space-y-2">
                  {activeDossier.battles.map((b, i) => (
                    <div key={i} className="p-2.5 rounded-sm bg-[#0f1324] border border-[#c8b282]/20 text-xs space-y-1">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <strong className="text-[#fff4d4]">{b.scene} · ضد {b.opponent}</strong>
                        <span className="text-[10px] px-2 py-0.5 rounded-sm bg-[#1f2937] text-[#fde68a]">
                          {b.sourceType} · {b.result}
                        </span>
                      </div>
                      <p><strong>الاستخدام والنتيجة:</strong> {b.usage} — {b.outcome}</p>
                      <p className="text-[#bae6fd]/90"><strong>السبب:</strong> {b.why}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* 8. 8-Axis Rating Bars */}
              <div className="rounded-md border border-[#e6cf8b]/40 bg-[#171c33] p-4 space-y-2.5">
                <div className="text-sm font-bold text-[#fde68a]">تقييم القدرة (من 10)</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {STAT_LABELS.map((st) => {
                    const val = activeDossier.ratings[st.key] as number;
                    return (
                      <div key={st.key} className="space-y-1 text-xs">
                        <div className="flex justify-between">
                          <span className="text-[#e8e1c8]">{st.label}</span>
                          <span className="font-bold tabular-nums" style={{ color: st.color }}>
                            {val}/10
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-[#0d1121] overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all"
                            style={{ width: `${val * 10}%`, backgroundColor: st.color }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
                <p className="text-[11px] text-[#e0d8be]/85 pt-1">{activeDossier.ratings.rationale}</p>
              </div>

              {/* 9. Fictional Upgrade (Clearly Tagged!) */}
              <div className="rounded-md border border-[#e879f9]/55 bg-[#201433] p-4 space-y-2 text-xs">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-1.5 text-sm font-bold text-[#f5d0fe]">
                    <Sparkles className="w-4 h-4 text-[#e879f9]" />
                    <span>تطوير التقنية: {activeDossier.upgrade.newNameAr}</span>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded-sm bg-[#4a1d61] border border-[#e879f9]/60 text-[#f5d0fe]">
                    نسخة تخيلية — ليست من القصة الأصلية
                  </span>
                </div>
                <div className="text-[11px] text-[#fde68a]" dir="ltr">{activeDossier.upgrade.newName}</div>
                <p><strong>الشكل والأنيميشن المطور:</strong> {activeDossier.upgrade.visualDesign} — {activeDossier.upgrade.upgradedAnimation}</p>
                <p><strong>التأثير الأقوى والاستخدامات:</strong> {activeDossier.upgrade.strongerEffect} · {activeDossier.upgrade.extraUses}</p>
                <p><strong>تحسين هجومي / دفاعي:</strong> {activeDossier.upgrade.offensiveUpgrade} · {activeDossier.upgrade.defensiveUpgrade}</p>
                <p className="text-[#fca5a5]"><strong>عيوب وتكاليف جديدة:</strong> {activeDossier.upgrade.newDrawbacks}</p>
              </div>

              {/* 10 & 11: Fusion Synergy + Timed Storyboard */}
              <div className="rounded-md border border-[#7dd3fc]/40 bg-[#131d33] p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2 text-sm font-bold text-[#bae6fd]">
                    <Clapperboard className="w-4 h-4" />
                    <span>المشهد السينمائي بالثواني ({activeDossier.cinematicDurationSec} ثانية)</span>
                  </div>
                  <span className="text-[11px] text-[#fde68a] flex items-center gap-1">
                    <ArrowRight className="w-3 h-3" />
                    دمج مقترح: {activeDossier.suggestedFusionPartner}
                  </span>
                </div>
                <div className="overflow-x-auto rounded-sm border border-[#7dd3fc]/25">
                  <table className="w-full text-right border-collapse text-xs">
                    <thead>
                      <tr className="bg-[#1b294a] text-[#bae6fd]">
                        <th className="p-2">التوقيت</th>
                        <th className="p-2">اللقطة</th>
                        <th className="p-2">الكاميرا</th>
                        <th className="p-2">الحدث والمؤثرات</th>
                        <th className="p-2">الصوت</th>
                      </tr>
                    </thead>
                    <tbody>
                      {activeDossier.cinematicShots.map((sh, i) => (
                        <tr key={i} className="border-t border-[#7dd3fc]/15 bg-[#0f172a]">
                          <td className="p-2 whitespace-nowrap font-bold text-[#7dd3fc] tabular-nums" dir="ltr">
                            {sh.timeRange}
                          </td>
                          <td className="p-2 font-semibold text-[#fff4d4] whitespace-nowrap">{sh.shotTitle}</td>
                          <td className="p-2 text-[#e0eef8]/90">{sh.camera}</td>
                          <td className="p-2 text-[#f4e8c4]">{sh.action} · <span className="text-[#bae6fd]">{sh.fx}</span></td>
                          <td className="p-2 text-[#d8b4fe]">{sh.audio}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* 12. YouTube References (Honestly Labeled Search Links) */}
              <div className="rounded-md border border-[#c8b282]/35 bg-[#171c33] p-4 space-y-2">
                <div className="flex items-center gap-2 text-sm font-bold text-[#fde68a]">
                  <BookOpen className="w-4 h-4" />
                  <span>فيديوهات ومراجع YouTube (روابط بحث مباشرة وموثقة الصفة)</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {activeDossier.references.map((ref, i) => (
                    <a
                      key={i}
                      href={ref.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2.5 rounded-sm bg-[#0f1324] border border-[#c8b282]/25 hover:border-[#fde047] flex items-center justify-between gap-2 text-xs text-[#f4e8c4] transition-colors"
                    >
                      <div className="min-w-0">
                        <div className="font-semibold truncate">{ref.label}</div>
                        <div className="text-[10px] text-[#c8b282]/80">
                          {ref.kind} · {ref.sourceTag}
                        </div>
                      </div>
                      <ExternalLink className="w-3.5 h-3.5 text-[#fde047] shrink-0" />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* 8-Axis Universe Comparison Table */}
          <div className="rounded-md border border-[#c8b282]/35 bg-[#121629] p-4 space-y-2">
            <h4 className="text-sm font-bold text-[#fde68a]">
              جدول المقارنة داخل {activeVolume.titleAr} (اضغط على أي تقنية لفتح ملفها الكامل)
            </h4>
            <div className="overflow-x-auto rounded-sm border border-[#c8b282]/25">
              <table className="w-full text-right border-collapse text-xs">
                <thead>
                  <tr className="bg-[#1b213d] text-[#fde68a]">
                    <th className="p-2">التقنية</th>
                    <th className="p-2">هجوم</th>
                    <th className="p-2">دفاع</th>
                    <th className="p-2">سرعة</th>
                    <th className="p-2">مدى</th>
                    <th className="p-2">تحكم</th>
                    <th className="p-2">مرونة</th>
                    <th className="p-2">صعوبة</th>
                    <th className="p-2">مخاطرة</th>
                  </tr>
                </thead>
                <tbody>
                  {universeDossiers.map((d) => (
                    <tr
                      key={d.abilityId}
                      onClick={() => setSelectedAbilityId(d.abilityId)}
                      className={`border-t border-[#c8b282]/15 cursor-pointer transition-colors ${
                        d.abilityId === activeDossier.abilityId
                          ? 'bg-[#2a3154]'
                          : 'bg-[#121629] hover:bg-[#191f38]'
                      }`}
                    >
                      <td className="p-2 font-semibold text-[#fff4d4] whitespace-nowrap" dir="ltr">
                        {d.englishName}
                      </td>
                      <td className="p-2 tabular-nums text-[#f87171]">{d.ratings.offense}</td>
                      <td className="p-2 tabular-nums text-[#38bdf8]">{d.ratings.defense}</td>
                      <td className="p-2 tabular-nums text-[#34d399]">{d.ratings.speed}</td>
                      <td className="p-2 tabular-nums text-[#fbbf24]">{d.ratings.range}</td>
                      <td className="p-2 tabular-nums text-[#c084fc]">{d.ratings.control}</td>
                      <td className="p-2 tabular-nums text-[#f472b6]">{d.ratings.flexibility}</td>
                      <td className="p-2 tabular-nums text-[#fb923c]">{d.ratings.difficulty}</td>
                      <td className="p-2 tabular-nums text-[#ef4444]">{d.ratings.risk}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
