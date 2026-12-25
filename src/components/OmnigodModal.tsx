import React, { useMemo, useState } from 'react';
import { Check, Crown, Flame, Search, Shield, Sparkles, Swords, X, Zap } from 'lucide-react';
import {
  AbilityCategory,
  AnimeUniverseId,
  CORE_FUSIONS,
  OMNIGOD_ABILITIES,
  OMNIGOD_IDENTITY,
  TOP_10_DEFENSES,
  TOP_20_ULTIMATES,
  TRANSFORMATION_PHASES,
  UNIVERSES,
  fuseAbilities,
} from '../data/omnigod';

import { EncyclopediaView } from './EncyclopediaView';

type OmnigodTab =
  | 'volumes'
  | 'identity'
  | 'abilities'
  | 'fusions'
  | 'phases'
  | 'ultimates'
  | 'defenses'
  | 'table';

interface OmnigodModalProps {
  onClose: () => void;
  equippedLoadout?: string[];
  onEquipAbility?: (abilityId: string, castNow?: boolean) => void;
  onEquipUniverse?: (universeId: AnimeUniverseId) => void;
  transformationPhase?: number;
  onSetPhase?: (phase: number) => void;
}

const CATEGORY_LABELS: Record<AbilityCategory, { label: string; color: string }> = {
  offensive: { label: 'هجومي', color: '#f87171' },
  defensive: { label: 'دفاعي', color: '#38bdf8' },
  mental: { label: 'عقلي وإدراكي', color: '#c084fc' },
  cosmic: { label: 'زمن / واقع / مفاهيم', color: '#fbbf24' },
};

export const OmnigodModal: React.FC<OmnigodModalProps> = ({
  onClose,
  equippedLoadout = [],
  onEquipAbility,
  onEquipUniverse,
  transformationPhase = 1,
  onSetPhase,
}) => {
  const [tab, setTab] = useState<OmnigodTab>('volumes');
  const [universeFilter, setUniverseFilter] = useState<AnimeUniverseId | 'all'>('all');
  const [categoryFilter, setCategoryFilter] = useState<AbilityCategory | 'all'>('all');
  const [query, setQuery] = useState('');
  const [fusionPick, setFusionPick] = useState<string[]>([
    'bl_almighty',
    'jjk_limitless',
    'jj_ger',
  ]);

  const filteredAbilities = useMemo(() => {
    const q = query.trim().toLowerCase();
    return OMNIGOD_ABILITIES.filter((ab) => {
      if (universeFilter !== 'all' && ab.universe !== universeFilter) return false;
      if (categoryFilter !== 'all' && ab.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        ab.originalName.toLowerCase().includes(q) ||
        ab.evolvedName.toLowerCase().includes(q) ||
        ab.evolvedNameAr.includes(q) ||
        ab.owner.toLowerCase().includes(q) ||
        ab.originalMechanism.includes(q) ||
        ab.evolvedMechanism.includes(q)
      );
    });
  }, [universeFilter, categoryFilter, query]);

  const customFusion = useMemo(() => fuseAbilities(fusionPick), [fusionPick]);

  const toggleFusionAbility = (id: string) => {
    setFusionPick((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 4) return [...prev.slice(1), id];
      return [...prev, id];
    });
  };

  const tabs: Array<{ id: OmnigodTab; label: string }> = [
    { id: 'volumes', label: 'المجلدات الـ 9 (التحليل الكامل)' },
    { id: 'identity', label: 'الهوية والمظهر' },
    { id: 'abilities', label: `البطاقات السريعة (${OMNIGOD_ABILITIES.length})` },
    { id: 'fusions', label: 'مختبر الدمج' },
    { id: 'phases', label: 'التحولات (5)' },
    { id: 'ultimates', label: 'أقوى 20 هجمة' },
    { id: 'defenses', label: 'أقوى 10 دفاعات' },
    { id: 'table', label: 'الجدول الشامل والقتال' },
  ];

  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-5 bg-[#090b16]/90"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="THE ABSOLUTE OMNIGOD Encyclopedia"
        className="w-full max-w-6xl h-[90vh] flex flex-col rounded-md border border-[#e6cf8b]/75 bg-[#121629] text-[#f4e8c4] shadow-[0_28px_80px_rgba(0,0,0,0.85)] overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-[#d4b777]/35 bg-[#181d36]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#fde047] via-[#d97706] to-[#7c2d12] flex items-center justify-center text-[#1a1204] shadow-[0_0_18px_rgba(253,224,71,0.45)] shrink-0">
              <Crown className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-display text-lg sm:text-xl font-bold tracking-[0.06em] text-[#fde68a]">
                  {OMNIGOD_IDENTITY.name}
                </h2>
                <span className="text-[10px] px-2 py-0.5 rounded-sm bg-[#fde047]/15 border border-[#fde047]/50 text-[#fef08a] uppercase tracking-[0.08em]">
                  {OMNIGOD_IDENTITY.ultimateAbility}
                </span>
              </div>
              <p className="text-xs text-[#e0d8be]/85 truncate">
                {OMNIGOD_IDENTITY.arabicTitle} · {OMNIGOD_IDENTITY.title}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق موسوعة Omnigod"
            className="w-9 h-9 rounded-sm border border-[#c8b282]/45 hover:border-[#fde68a] hover:bg-[#23294a] flex items-center justify-center text-[#f2e3b3] cursor-pointer shrink-0 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-1.5 px-4 py-2.5 border-b border-[#c8b282]/25 bg-[#0f1324] overflow-x-auto">
          {tabs.map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`px-3 py-1.5 rounded-sm text-xs font-semibold whitespace-nowrap border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#e6cf8b] text-[#1a1524] border-[#fff5cc]'
                    : 'bg-[#171c33] text-[#e0d8be]/85 border-[#c8b282]/25 hover:border-[#e6cf8b]/70'
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5">
          {/* 0. FULL 9-VOLUME ENCYCLOPEDIA */}
          {tab === 'volumes' && (
            <EncyclopediaView
              equippedLoadout={equippedLoadout}
              onEquipAbility={onEquipAbility}
              onEquipUniverse={onEquipUniverse}
            />
          )}

          {/* 1. IDENTITY & APPEARANCE */}
          {tab === 'identity' && (
            <div className="space-y-5">
              <div className="rounded-md border border-[#fde047]/45 bg-gradient-to-l from-[#241b3d] via-[#1a1e38] to-[#1a1426] p-5">
                <div className="text-xs text-[#fde68a] tracking-[0.12em] uppercase mb-1">
                  المبدأ النهائي · FINAL PRINCIPLE
                </div>
                <p className="text-sm sm:text-base leading-relaxed text-[#fff7dc]">
                  {OMNIGOD_IDENTITY.finalPrinciple}
                </p>
                <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
                  {UNIVERSES.map((u) => (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => {
                        setUniverseFilter(u.id);
                        setTab('abilities');
                      }}
                      className="p-2.5 rounded-sm bg-[#0f1324] border border-[#c8b282]/30 hover:border-[#fde68a] text-center cursor-pointer transition-colors"
                    >
                      <div className="text-sm font-bold" style={{ color: u.accent }}>
                        {u.count}
                      </div>
                      <div className="text-[11px] text-[#f2e3b3] font-medium truncate">
                        {u.arabicName}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="rounded-md border border-[#c8b282]/35 bg-[#171c33] p-4 space-y-2.5">
                  <div className="flex items-center gap-2 text-[#fde68a] font-bold text-sm">
                    <Sparkles className="w-4 h-4" />
                    <span>وصف الشكل الخارجي والهالة</span>
                  </div>
                  <ul className="space-y-2 text-xs sm:text-sm text-[#e8e1c8]/95 leading-relaxed list-disc pr-5">
                    {OMNIGOD_IDENTITY.appearance.map((line, i) => (
                      <li key={i}>{line}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-md border border-[#38bdf8]/40 bg-[#141a30] p-4 space-y-2.5">
                  <div className="flex items-center gap-2 text-[#7dd3fc] font-bold text-sm">
                    <Shield className="w-4 h-4" />
                    <span>الأنظمة الدفاعية والمناعات المطلقة (14)</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-[#dff2ff]/95">
                    {OMNIGOD_IDENTITY.immunities.map((imm, i) => (
                      <div
                        key={i}
                        className="px-2.5 py-1.5 rounded-sm bg-[#0f1528] border border-[#38bdf8]/25"
                      >
                        {imm}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 2. ALL 103 ABILITIES */}
          {tab === 'abilities' && (
            <div className="space-y-4">
              <div className="flex flex-col md:flex-row gap-2.5 items-stretch md:items-center justify-between">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-[#c8b282]/70 absolute right-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="ابحث بالاسم أو الشخصية أو التأثير..."
                    className="w-full pr-9 pl-3 py-1.5 rounded-sm bg-[#0d1121] border border-[#c8b282]/40 text-xs text-[#fff7dc] placeholder:text-[#c8b282]/50 focus:outline-none focus:border-[#fde68a]"
                  />
                </div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {(['all', 'offensive', 'defensive', 'mental', 'cosmic'] as const).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategoryFilter(cat)}
                      className={`px-2.5 py-1 rounded-sm text-[11px] font-medium border cursor-pointer ${
                        categoryFilter === cat
                          ? 'bg-[#e6cf8b] text-[#181426] border-[#fff5cc]'
                          : 'bg-[#171c33] text-[#e0d8be]/85 border-[#c8b282]/25'
                      }`}
                    >
                      {cat === 'all' ? 'كل التصنيفات' : CATEGORY_LABELS[cat].label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-1.5 flex-wrap">
                <button
                  type="button"
                  onClick={() => setUniverseFilter('all')}
                  className={`px-2.5 py-1 rounded-sm text-[11px] font-semibold border cursor-pointer ${
                    universeFilter === 'all'
                      ? 'bg-[#fde68a] text-[#1a1426] border-[#fff5cc]'
                      : 'bg-[#171c33] text-[#e0d8be]/85 border-[#c8b282]/25'
                  }`}
                >
                  جميع العوالم ({OMNIGOD_ABILITIES.length})
                </button>
                {UNIVERSES.map((u) => (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => setUniverseFilter(u.id)}
                    className={`px-2.5 py-1 rounded-sm text-[11px] font-semibold border cursor-pointer ${
                      universeFilter === u.id
                        ? 'text-[#0e1120] border-white/80'
                        : 'bg-[#171c33] text-[#e0d8be]/85 border-[#c8b282]/25'
                    }`}
                    style={
                      universeFilter === u.id ? { backgroundColor: u.accent } : undefined
                    }
                  >
                    {u.arabicName} ({u.count})
                  </button>
                ))}
              </div>

              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="text-[11px] text-[#c8b282]/80">
                  النتائج المعروضة: {filteredAbilities.length} من أصل {OMNIGOD_ABILITIES.length} قدرة أصلية ومطوّرة
                </div>
                {onEquipUniverse && universeFilter !== 'all' && (
                  <button
                    type="button"
                    onClick={() => onEquipUniverse(universeFilter)}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-sm bg-[#fde047] hover:bg-[#fef08a] text-[#1a1204] text-[11px] font-bold cursor-pointer transition-colors"
                  >
                    <Zap className="w-3.5 h-3.5" />
                    <span>تجهيز مجموعة العالم (9 قدرات) في الشريط</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {filteredAbilities.map((ab) => {
                  const u = UNIVERSES.find((item) => item.id === ab.universe)!;
                  const cat = CATEGORY_LABELS[ab.category];
                  const isEquipped = equippedLoadout.includes(ab.id);
                  return (
                    <div
                      key={ab.id}
                      className={`rounded-sm border bg-[#171c33] p-3.5 space-y-2 transition-colors ${
                        isEquipped
                          ? 'border-[#fde047] shadow-[0_0_16px_rgba(253,224,71,0.16)]'
                          : 'border-[#c8b282]/30 hover:border-[#fde68a]/65'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="font-display text-sm font-bold text-[#fff4d4]" dir="ltr">
                            {ab.originalName}
                          </div>
                          <div className="text-[11px] text-[#d8cfa8]/85">
                            {u.name} · <span className="text-[#fde68a]">{ab.owner}</span>
                          </div>
                        </div>
                        <span
                          className="text-[10px] font-semibold px-2 py-0.5 rounded-sm shrink-0 border"
                          style={{
                            color: cat.color,
                            borderColor: `${cat.color}55`,
                            backgroundColor: `${cat.color}18`,
                          }}
                        >
                          {cat.label}
                        </span>
                      </div>

                      <div className="text-xs text-[#e0d8be]/90 leading-relaxed">
                        <span className="text-[#c8b282] font-semibold">الأصل: </span>
                        {ab.originalMechanism}
                      </div>

                      <div className="p-2.5 rounded-sm bg-[#0f1324] border border-[#fde047]/30 space-y-1">
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <span className="text-xs font-bold text-[#fde68a]" dir="ltr">
                            ★ {ab.evolvedName}
                          </span>
                          <span className="text-[11px] text-[#e9d5ff] font-medium">
                            {ab.evolvedNameAr}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#f0f4ff]/90 leading-relaxed">
                          {ab.evolvedMechanism}
                        </p>
                      </div>

                      {ab.canonNote && (
                        <div className="text-[10px] text-[#fcd34d]/90 bg-[#3a280a]/50 border border-[#f59e0b]/40 rounded-sm px-2 py-1">
                          ملاحظة مصدر: {ab.canonNote}
                        </div>
                      )}

                      {onEquipAbility && (
                        <div className="flex items-center gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => onEquipAbility(ab.id, false)}
                            className={`flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-sm text-[11px] font-bold border cursor-pointer transition-colors ${
                              isEquipped
                                ? 'bg-[#163120] border-[#4ade80]/70 text-[#86efac]'
                                : 'bg-[#23294a] hover:bg-[#313a66] border-[#c8b282]/45 text-[#fff4d4]'
                            }`}
                          >
                            {isEquipped ? <Check className="w-3.5 h-3.5" /> : null}
                            <span>{isEquipped ? 'مُجهّزة في الشريط' : 'تجهيز للعب'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onEquipAbility(ab.id, true)}
                            className="inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-sm bg-[#fde047] hover:bg-[#fef08a] text-[#1a1204] text-[11px] font-bold cursor-pointer transition-colors"
                          >
                            <Zap className="w-3.5 h-3.5" />
                            <span>استخدم الآن</span>
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 3. FUSION SYSTEM + INTERACTIVE LAB */}
          {tab === 'fusions' && (
            <div className="space-y-5">
              {/* Interactive Custom Fusion Lab */}
              <div className="rounded-md border border-[#c084fc]/60 bg-[#1a1530] p-4 space-y-3">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2 text-[#e9d5ff] font-bold text-sm">
                    <Flame className="w-4 h-4 text-[#c084fc]" />
                    <span>مختبر دمج القدرات التفاعلي (اختر 2 إلى 4 قدرات)</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setFusionPick([])}
                    className="text-[11px] px-2.5 py-1 rounded-sm border border-[#c084fc]/40 hover:bg-[#c084fc]/20 text-[#e9d5ff] cursor-pointer"
                  >
                    مسح الاختيار
                  </button>
                </div>

                <div className="p-3.5 rounded-sm bg-[#0f1224] border border-[#fde047]/45 space-y-1.5">
                  <div className="font-display text-base font-bold text-[#fde68a]" dir="ltr">
                    {customFusion.name}
                  </div>
                  <p className="text-xs text-[#f2e8cc]/95 leading-relaxed">
                    {customFusion.effect}
                  </p>
                  {customFusion.universes.length > 0 && (
                    <div className="text-[11px] text-[#c084fc]">
                      العوالم المدمجة: {customFusion.universes.join(' · ')}
                    </div>
                  )}
                </div>

                <div className="max-h-44 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-1.5 pr-1">
                  {OMNIGOD_ABILITIES.map((ab) => {
                    const selected = fusionPick.includes(ab.id);
                    return (
                      <button
                        key={ab.id}
                        type="button"
                        onClick={() => toggleFusionAbility(ab.id)}
                        className={`text-right px-2.5 py-1.5 rounded-sm border text-[11px] cursor-pointer transition-colors ${
                          selected
                            ? 'bg-[#c084fc]/25 border-[#fde047] text-[#fff8dc]'
                            : 'bg-[#111528] border-[#c8b282]/20 text-[#d8d0b4]/85 hover:border-[#c084fc]/60'
                        }`}
                      >
                        <div className="font-semibold truncate" dir="ltr">
                          {ab.originalName}
                        </div>
                        <div className="text-[10px] opacity-75 truncate">{ab.owner}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 10 Core Fusion Formulas */}
              <div className="space-y-2.5">
                <h3 className="text-sm font-bold text-[#fde68a]">الدمجات الأساسية العشرة (10)</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {CORE_FUSIONS.map((f, idx) => (
                    <div
                      key={f.id}
                      className="rounded-sm bg-[#171c33] border p-3.5 space-y-1.5"
                      style={{ borderColor: `${f.color}55` }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-sm" style={{ color: f.color }}>
                          #{idx + 1} · {f.arabicName}
                        </span>
                        <span className="text-[10px] text-[#e0d8be]/75" dir="ltr">
                          {f.name}
                        </span>
                      </div>
                      <div className="text-[11px] text-[#fde68a]/90" dir="ltr">
                        {f.components.join('  +  ')}
                      </div>
                      <p className="text-xs text-[#e8e1c8]/95 leading-relaxed">{f.effect}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 4. 5 TRANSFORMATION PHASES */}
          {tab === 'phases' && (
            <div className="grid grid-cols-1 gap-3">
              {TRANSFORMATION_PHASES.map((ph) => (
                <div
                  key={ph.phase}
                  className="rounded-md bg-[#171c33] border p-4 flex flex-col sm:flex-row sm:items-center gap-4"
                  style={{ borderColor: `${ph.color}70` }}
                >
                  <div
                    className="w-14 h-14 rounded-full shrink-0 flex items-center justify-center font-display text-2xl font-black text-[#12101a]"
                    style={{
                      backgroundColor: ph.color,
                      boxShadow: `0 0 22px ${ph.color}66`,
                    }}
                  >
                    {ph.phase}
                  </div>
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="text-base font-bold text-[#fff7dc]">{ph.arabicName}</div>
                      <span
                        className="font-display text-xs uppercase tracking-[0.08em]"
                        style={{ color: ph.color }}
                        dir="ltr"
                      >
                        {ph.name}
                      </span>
                    </div>
                    <div className="text-xs font-semibold text-[#d8b4fe]">
                      يفتح: {ph.unlocks}
                    </div>
                    <p className="text-xs sm:text-sm text-[#e0d8be]/95 leading-relaxed">
                      {ph.description}
                    </p>
                  </div>
                  {onSetPhase && (
                    <button
                      type="button"
                      onClick={() => onSetPhase(ph.phase)}
                      className="px-3.5 py-2 rounded-sm text-xs font-bold shrink-0 cursor-pointer transition-colors border"
                      style={
                        transformationPhase === ph.phase
                          ? { backgroundColor: ph.color, color: '#12101a', borderColor: '#ffffff' }
                          : { backgroundColor: '#0f1324', color: ph.color, borderColor: `${ph.color}88` }
                      }
                    >
                      {transformationPhase === ph.phase ? 'نشط الآن' : 'تحوّل الآن'}
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* 5. TOP 20 ULTIMATES */}
          {tab === 'ultimates' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {TOP_20_ULTIMATES.map((u) => (
                <div
                  key={u.rank}
                  className="rounded-sm bg-[#171c33] border border-[#f59e0b]/35 p-3 flex items-start gap-3"
                >
                  <div className="w-8 h-8 rounded-sm bg-[#f59e0b]/20 border border-[#fde047]/60 text-[#fde68a] font-bold text-xs flex items-center justify-center shrink-0 tabular-nums">
                    {u.rank}
                  </div>
                  <div className="space-y-0.5 min-w-0">
                    <div className="text-sm font-bold text-[#fff4d4]">{u.arabicName}</div>
                    <div className="text-[11px] text-[#f59e0b]" dir="ltr">
                      {u.name} · {u.source}
                    </div>
                    <p className="text-xs text-[#e0d8be]/90 leading-relaxed">{u.effect}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 6. TOP 10 DEFENSES */}
          {tab === 'defenses' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {TOP_10_DEFENSES.map((d) => (
                <div
                  key={d.rank}
                  className="rounded-sm bg-[#131d33] border border-[#38bdf8]/45 p-3.5 flex items-start gap-3"
                >
                  <div className="w-8 h-8 rounded-sm bg-[#38bdf8]/20 border border-[#7dd3fc]/60 text-[#bae6fd] font-bold text-xs flex items-center justify-center shrink-0 tabular-nums">
                    {d.rank}
                  </div>
                  <div className="space-y-0.5 min-w-0">
                    <div className="text-sm font-bold text-[#e0f2fe]">{d.arabicName}</div>
                    <div className="text-[11px] text-[#7dd3fc]" dir="ltr">
                      {d.name} · {d.source}
                    </div>
                    <p className="text-xs text-[#d6e8f8]/95 leading-relaxed">{d.effect}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 7. BATTLE PROTOCOL + FULL MASTER TABLE */}
          {tab === 'table' && (
            <div className="space-y-5">
              <div className="rounded-md border border-[#fde047]/40 bg-[#171c33] p-4 space-y-2.5">
                <div className="flex items-center gap-2 text-[#fde68a] font-bold text-sm">
                  <Swords className="w-4 h-4" />
                  <span>طريقة عمل الشخصية في معركة ضد أقوى شخصيات الأنمي</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-5 gap-2.5">
                  {OMNIGOD_IDENTITY.battleProtocol.map((b, i) => (
                    <div
                      key={i}
                      className="rounded-sm bg-[#0f1324] border border-[#c8b282]/25 p-2.5 space-y-1"
                    >
                      <div className="text-[11px] font-bold text-[#fde68a]">
                        {i + 1}. {b.step}
                      </div>
                      <p className="text-[11px] text-[#e0d8be]/90 leading-relaxed">{b.detail}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="overflow-x-auto rounded-md border border-[#c8b282]/35">
                <table className="w-full text-right border-collapse text-xs">
                  <thead>
                    <tr className="bg-[#1b213d] text-[#fde68a] border-b border-[#c8b282]/35">
                      <th className="p-2.5 font-bold">#</th>
                      <th className="p-2.5 font-bold">العالم</th>
                      <th className="p-2.5 font-bold">القدرة الأصلية</th>
                      <th className="p-2.5 font-bold">صاحبها الأصلي</th>
                      <th className="p-2.5 font-bold">المستوى المطوّر</th>
                      <th className="p-2.5 font-bold">التصنيف</th>
                      {onEquipAbility && <th className="p-2.5 font-bold">اللعب</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {OMNIGOD_ABILITIES.map((ab, idx) => {
                      const u = UNIVERSES.find((item) => item.id === ab.universe)!;
                      const cat = CATEGORY_LABELS[ab.category];
                      const isEquipped = equippedLoadout.includes(ab.id);
                      return (
                        <tr
                          key={ab.id}
                          className="border-b border-[#c8b282]/15 bg-[#121629] hover:bg-[#191f38]"
                        >
                          <td className="p-2 text-[#c8b282]/75 tabular-nums">{idx + 1}</td>
                          <td className="p-2 font-medium whitespace-nowrap" style={{ color: u.accent }}>
                            {u.arabicName}
                          </td>
                          <td className="p-2 font-semibold text-[#fff4d4]" dir="ltr">
                            {ab.originalName}
                          </td>
                          <td className="p-2 text-[#e0d8be]/90">{ab.owner}</td>
                          <td className="p-2 text-[#fde68a]">
                            <div dir="ltr">{ab.evolvedName}</div>
                            <div className="text-[10px] text-[#d8b4fe]">{ab.evolvedNameAr}</div>
                          </td>
                          <td className="p-2 whitespace-nowrap" style={{ color: cat.color }}>
                            {cat.label}
                          </td>
                          {onEquipAbility && (
                            <td className="p-2 whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => onEquipAbility(ab.id, true)}
                                className="px-2 py-1 rounded-sm bg-[#fde047] hover:bg-[#fef08a] text-[#1a1204] text-[10px] font-bold cursor-pointer"
                              >
                                {isEquipped ? 'استخدم ⚡' : 'تجهيز وإطلاق'}
                              </button>
                            </td>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
