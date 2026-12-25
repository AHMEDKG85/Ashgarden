import React from 'react';
import { BookOpen, Camera, Crown, Eye, MousePointer2, Pause, RotateCcw, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { TRANSFORMATION_PHASES, UNIVERSES } from '../data/omnigod';
import { getOmnigodAbilityById } from '../game/omnigodCombat';
import { getDeckSpells, SPELL_MAP } from '../game/spells';
import { SMALL_MAGIC_MAP, SmallMagicSpellId } from '../game/smallMagicSpells';
import { HudSnapshot, SpellDeck, SpellId } from '../game/types';
import { SmallMagicMedallion } from './SmallMagicIcons';
import { SpellMedallion } from './SpellIcons';

interface GameHudProps {
  hud: HudSnapshot;
  omnigodOpen: boolean;
  onSelectSpell: (id: SpellId) => void;
  onSelectSmallMagicSlot: (index: number) => void;
  onSelectOmnigodSlot: (index: number) => void;
  onCyclePhase: () => void;
  onToggleCursor: () => void;
  onToggleDeck: () => void;
  onSetDeck: (deck: SpellDeck) => void;
  onToggleSpellbook: () => void;
  onOpenOmnigod: () => void;
  onCycleCamera: () => void;
  onResetWorld: () => void;
  onToggleMute: () => void;
  onPause: () => void;
  onToggleHint: () => void;
}

export const GameHud: React.FC<GameHudProps> = ({
  hud,
  omnigodOpen,
  onSelectSpell,
  onSelectSmallMagicSlot,
  onSelectOmnigodSlot,
  onCyclePhase,
  onToggleCursor,
  onToggleDeck: _onToggleDeck,
  onSetDeck,
  onToggleSpellbook,
  onOpenOmnigod,
  onCycleCamera,
  onResetWorld,
  onToggleMute,
  onPause,
  onToggleHint,
}) => {
  const deckSpells =
    hud.deck === 'omnigod' || hud.deck === 'smallmagic' ? [] : getDeckSpells(hud.deck);
  const hpPct = Math.max(0, Math.min(100, (hud.playerHp / hud.playerMaxHp) * 100));
  const enemyPct = Math.max(0, Math.min(100, (hud.enemyHp / Math.max(1, hud.enemyMaxHp)) * 100));
  const activeSpellDef = SPELL_MAP[hud.activeSpell];
  const activeSmallMagicId = (hud.smallMagicRibbon[hud.activeSmallMagicIndex] ??
    hud.smallMagicRibbon[0] ??
    'purple') as SmallMagicSpellId;
  const activeSmallMagicDef = SMALL_MAGIC_MAP[activeSmallMagicId];
  const activeOmnigodId = hud.omnigodLoadout[hud.activeOmnigodIndex] ?? hud.omnigodLoadout[0];
  const activeOmnigodDef = activeOmnigodId ? getOmnigodAbilityById(activeOmnigodId) : null;
  const activeOmnigodUniverse = activeOmnigodDef
    ? UNIVERSES.find((u) => u.id === activeOmnigodDef.universe)
    : undefined;
  const phaseInfo =
    TRANSFORMATION_PHASES.find((p) => p.phase === hud.transformationPhase) ?? TRANSFORMATION_PHASES[0];

  const reticleColor =
    hud.deck === 'omnigod'
      ? activeOmnigodUniverse?.accent ?? '#fde047'
      : hud.deck === 'smallmagic'
        ? activeSmallMagicDef.color
        : activeSpellDef.color;
  const reticleGlow =
    hud.deck === 'omnigod'
      ? activeOmnigodUniverse?.accent ?? '#fde047'
      : hud.deck === 'smallmagic'
        ? activeSmallMagicDef.glowColor
        : activeSpellDef.glowColor;

  const hideCursor =
    hud.state === 'playing' && !hud.spellbookOpen && !omnigodOpen && !hud.cursorUnlocked;

  return (
    <div
      className={`fixed inset-0 z-10 pointer-events-none flex flex-col justify-between ${
        hideCursor ? 'cursor-hidden' : ''
      }`}
    >
      {/* Fast Radial Screen Impact Flash (casting / heavy destruction / transformations) */}
      {hud.screenFlashSeq > 0 && (
        <div
          key={`flash-${hud.screenFlashSeq}`}
          className="fixed inset-0 pointer-events-none z-0 animate-screen-flash"
          style={{
            background: `radial-gradient(circle at 50% 48%, ${hud.screenFlashColor}66 0%, ${hud.screenFlashColor}22 42%, transparent 78%)`,
          }}
        />
      )}

      {/* Subtle Chromatic Time-Stop Vignette */}
      {hud.timeStopActive && (
        <div
          className="fixed inset-0 pointer-events-none z-0 animate-time-stop"
          style={{
            boxShadow: 'inset 0 0 110px rgba(168, 85, 247, 0.45), inset 0 0 42px rgba(253, 224, 71, 0.35)',
          }}
        />
      )}

      {/* Top Perimeter Row */}
      <div className="flex items-start justify-between p-4 gap-4 relative z-10">
        {/* Top-Left Player Vitality, Score & Live Transformation Phase Toggle */}
        <div className="flex flex-col gap-1.5 min-w-[184px]">
          <div className="flex items-baseline justify-between gap-4">
            <div className="flex items-baseline gap-1.5">
              <span className="text-[10px] uppercase tracking-[0.14em] text-[#e6cf8b]/85 magic-text-shadow">
                HP
              </span>
              <span className="font-display text-xl font-bold text-[#f2e3b3] tabular-nums magic-text-shadow">
                {hud.playerHp}
              </span>
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-[10px] uppercase tracking-[0.14em] text-[#e6cf8b]/85 magic-text-shadow">
                Score
              </span>
              <span className="font-display text-lg font-bold text-[#f2e3b3] tabular-nums magic-text-shadow">
                {hud.score}
              </span>
            </div>
          </div>
          <div className="h-2 w-full rounded-full bg-[#151828]/80 border border-[#c8b282]/50 overflow-hidden">
            <div
              className="h-full transition-all duration-150"
              style={{
                width: `${hpPct}%`,
                backgroundColor: hpPct > 35 ? '#e6cf8b' : '#ef4444',
              }}
            />
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onCyclePhase();
              }}
              title="Transform Phase [T]"
              className="pointer-events-auto inline-flex items-center gap-1 px-2 py-0.5 rounded-sm border text-[10px] font-bold tracking-[0.06em] cursor-pointer transition-colors"
              style={{
                backgroundColor: '#151828e6',
                borderColor: `${phaseInfo.color}aa`,
                color: phaseInfo.color,
              }}
            >
              <Sparkles className="w-3 h-3" />
              <span>PHASE {hud.transformationPhase}/5 [T]</span>
            </button>
            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onToggleCursor();
              }}
              title="Toggle Free Cursor [Ctrl]"
              className={`pointer-events-auto inline-flex items-center gap-1 px-2 py-0.5 rounded-sm border text-[10px] font-semibold cursor-pointer transition-colors ${
                hud.cursorUnlocked
                  ? 'bg-[#0ea5e9]/25 border-[#7dd3fc] text-[#e0f2fe]'
                  : 'bg-[#151828]/80 border-[#c8b282]/40 text-[#e6cf8b]/85 hover:border-[#e6cf8b]'
              }`}
            >
              <MousePointer2 className="w-3 h-3" />
              <span>{hud.cursorUnlocked ? 'Cursor Free' : 'Ctrl'}</span>
            </button>
          </div>
          <div className="inline-block w-fit px-1.5 py-0.5 rounded-sm bg-[#11172a]/55 text-[11px] text-[#f7eed3] tabular-nums">
            {hud.mode === 'sandbox' ? 'Sandbox' : hud.mode === 'duel' ? '1v1 Duel' : 'Boss Hunt'} · {hud.destroyedBlocks}/{hud.totalBlocks} shattered · {hud.monstersDefeated} slain
          </div>
        </div>

        {/* Top-Center Boss / Rival HP Bar (when in Duel or Boss mode) */}
        {hud.mode !== 'sandbox' && (
          <div className="flex flex-col items-center gap-1 min-w-[240px] max-w-[38vw] flex-1">
            <div className="flex items-baseline justify-between w-full px-1">
              <span className="font-display text-xs sm:text-sm font-semibold tracking-[0.08em] uppercase text-[#f2e3b3] magic-text-shadow truncate">
                {hud.enemyName}
              </span>
              <span className="text-xs text-[#fde68a] tabular-nums magic-text-shadow">
                {hud.enemyHp}/{hud.enemyMaxHp}
                {hud.mode === 'boss' ? ` · P${hud.enemyPhase}` : ''}
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-[#151828]/85 border border-[#d49b38]/70 overflow-hidden">
              <div
                className="h-full transition-all duration-150"
                style={{
                  width: `${enemyPct}%`,
                  backgroundColor: hud.mode === 'boss' ? '#f59e0b' : '#c084fc',
                }}
              />
            </div>
          </div>
        )}

        {/* Top-Right Compact Utility Controls */}
        <div className="flex items-center gap-1.5 pointer-events-auto">
          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onOpenOmnigod();
            }}
            aria-label="Open THE ABSOLUTE OMNIGOD Encyclopedia (O)"
            title="THE ABSOLUTE OMNIGOD [O]"
            className="h-8 px-2.5 rounded-sm bg-[#2b2009]/90 hover:bg-[#4a340b] border border-[#fde047]/75 text-[#fde68a] flex items-center gap-1.5 cursor-pointer transition-colors text-[11px] font-bold tracking-[0.06em]"
          >
            <Crown className="w-3.5 h-3.5 text-[#fde047]" />
            <span className="hidden sm:inline">OMNIGOD</span>
          </button>
          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleSpellbook();
            }}
            aria-label="Open Book of Spells (Tab)"
            title="Book of Spells [Tab]"
            className="w-8 h-8 rounded-sm bg-[#1a1f36]/80 hover:bg-[#2a3154] border border-[#c8b282]/50 text-[#f2e3b3] flex items-center justify-center cursor-pointer transition-colors"
          >
            <BookOpen className="w-4 h-4" />
          </button>
          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onCycleCamera();
            }}
            aria-label={`Change camera view (${hud.cameraView})`}
            title="Camera view [V]"
            className="w-8 h-8 rounded-sm bg-[#1a1f36]/80 hover:bg-[#2a3154] border border-[#c8b282]/50 text-[#f2e3b3] flex items-center justify-center cursor-pointer transition-colors"
          >
            <Camera className="w-4 h-4" />
          </button>
          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onResetWorld();
            }}
            aria-label="Reset meadow"
            title="Reset world [R]"
            className="w-8 h-8 rounded-sm bg-[#1a1f36]/80 hover:bg-[#2a3154] border border-[#c8b282]/50 text-[#f2e3b3] flex items-center justify-center cursor-pointer transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleHint();
            }}
            aria-label="Toggle controls hint"
            title="Toggle hint [H]"
            className="w-8 h-8 rounded-sm bg-[#1a1f36]/80 hover:bg-[#2a3154] border border-[#c8b282]/50 text-[#f2e3b3] flex items-center justify-center cursor-pointer transition-colors"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleMute();
            }}
            aria-label={hud.muted ? 'Unmute audio' : 'Mute audio'}
            title="Mute [M]"
            className="w-8 h-8 rounded-sm bg-[#1a1f36]/80 hover:bg-[#2a3154] border border-[#c8b282]/50 text-[#f2e3b3] flex items-center justify-center cursor-pointer transition-colors"
          >
            {hud.muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onPause();
            }}
            aria-label="Pause game"
            title="Pause [P / Esc]"
            className="w-8 h-8 rounded-sm bg-[#1a1f36]/80 hover:bg-[#2a3154] border border-[#c8b282]/50 text-[#f2e3b3] flex items-center justify-center cursor-pointer transition-colors"
          >
            <Pause className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Exact center arcane reticle dot where the OS cursor merges and vanishes */}
      <div className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none flex items-center justify-center">
        <div
          className="rounded-full border transition-all duration-75"
          style={{
            width: `${14 + hud.chargeRatio * 28}px`,
            height: `${14 + hud.chargeRatio * 28}px`,
            borderColor: hud.chargeRatio > 0 ? reticleColor : 'rgba(255,244,205,0.85)',
            boxShadow: `0 0 10px ${reticleGlow}88`,
            opacity: hud.cursorUnlocked ? 0.35 : hud.chargeRatio > 0 ? 1 : 0.78,
          }}
        />
        <span
          className="absolute -left-2.5 w-2 h-px"
          style={{ backgroundColor: 'rgba(255,244,205,0.75)' }}
        />
        <span
          className="absolute -right-2.5 w-2 h-px"
          style={{ backgroundColor: 'rgba(255,244,205,0.75)' }}
        />
        <span
          className="absolute -top-2.5 h-2 w-px"
          style={{ backgroundColor: 'rgba(255,244,205,0.75)' }}
        />
        <span
          className="absolute -bottom-2.5 h-2 w-px"
          style={{ backgroundColor: 'rgba(255,244,205,0.75)' }}
        />
        <div
          className="absolute w-2 h-2 rounded-full ring-1 ring-white/80"
          style={{
            backgroundColor: reticleGlow,
            boxShadow: `0 0 8px ${reticleGlow}`,
          }}
        />
      </div>

      {/* Clear subtle badge shown ONLY while mouse cursor is unlocked via Ctrl */}
      {hud.cursorUnlocked && (
        <div
          dir="rtl"
          className="fixed top-16 left-1/2 -translate-x-1/2 z-30 pointer-events-none px-3.5 py-1 rounded-sm bg-[#0f172a]/90 border border-[#7dd3fc]/80 text-[#e0f2fe] text-xs font-semibold shadow-lg"
        >
          الماوس حر · اضغط <span className="text-[#fde047]">Ctrl</span> أو اضغط على الشاشة للعودة للتصويب
        </div>
      )}

      {/* Video-Accurate Anime Domain Expansion Cinematics (Gojo Six Eyes + Warp Lines / Sukuna Slash Grid + Fūga Bloom) */}
      {hud.domainActive && hud.domainKind === 'void' && (
        <div key="void-fx" className="fixed inset-0 pointer-events-none z-20 overflow-hidden">
          {/* Magenta/Violet hyperspeed radial warp tunnel matching the JJK Unlimited Void clip */}
          <div
            className="absolute -inset-[25%] animate-void-warp"
            style={{
              background:
                'repeating-conic-gradient(from 0deg, rgba(244,114,182,0.75) 0deg 2deg, transparent 2deg 9deg, rgba(168,85,247,0.65) 9deg 11deg, transparent 11deg 18deg, rgba(224,242,254,0.65) 18deg 19deg, transparent 19deg 27deg)',
              maskImage: 'radial-gradient(circle, transparent 14%, black 52%)',
              WebkitMaskImage: 'radial-gradient(circle, transparent 14%, black 52%)',
            }}
          />
          {/* Luminous ice-blue Six Eyes iris flash */}
          <div className="fixed inset-0 flex items-center justify-center animate-void-eye">
            <div
              className="w-44 h-44 rounded-full border-4 border-[#e0f2fe]"
              style={{
                background:
                  'radial-gradient(circle, #020617 20%, #0ea5e9 46%, #7dd3fc 68%, rgba(224,242,254,0) 100%)',
                boxShadow: '0 0 80px rgba(56,189,248,0.85)',
              }}
            />
          </div>
          <div
            className="absolute inset-0 animate-domain-flash"
            style={{
              background:
                'radial-gradient(circle at 46% 44%, rgba(224,242,254,0.78) 0%, rgba(56,189,248,0.38) 38%, rgba(2,4,14,0.92) 84%)',
            }}
          />
          <div className="fixed top-20 left-1/2 -translate-x-1/2 text-center animate-domain-title">
            <div className="text-xs sm:text-sm tracking-[0.42em] font-semibold uppercase text-[#bae6fd]">
              領域展開 · 無量空処
            </div>
            <div className="font-display text-2xl sm:text-3xl font-black tracking-[0.14em] uppercase magic-title-shadow text-[#f0f9ff]">
              UNLIMITED VOID
            </div>
          </div>
        </div>
      )}

      {hud.domainActive && hud.domainKind === 'shrine' && (
        <div key="shrine-fx" className="fixed inset-0 pointer-events-none z-20 overflow-hidden">
          {/* Blistering diagonal crimson & white razor slash grid matching the JJK Malevolent Shrine clip */}
          <svg
            viewBox="0 0 1000 600"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full animate-shrine-slashes"
          >
            <g stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" opacity="0.9">
              <line x1="60" y1="0" x2="480" y2="600" />
              <line x1="280" y1="0" x2="760" y2="600" />
              <line x1="620" y1="0" x2="120" y2="600" />
              <line x1="940" y1="40" x2="360" y2="600" />
              <line x1="0" y1="180" x2="1000" y2="340" />
            </g>
            <g stroke="#ef4444" strokeWidth="4.2" strokeLinecap="round" opacity="0.88">
              <line x1="0" y1="80" x2="960" y2="540" />
              <line x1="140" y1="600" x2="880" y2="0" />
              <line x1="420" y1="0" x2="900" y2="600" />
              <line x1="780" y1="0" x2="260" y2="600" />
              <line x1="0" y1="420" x2="1000" y2="120" />
            </g>
          </svg>
          {/* Golden-amber Fūga (開 / Open) flame pillar bloom rising behind the shrine */}
          <div
            className="absolute left-1/2 bottom-0 -translate-x-1/2 w-[56vw] h-[90vh] animate-fuga-bloom"
            style={{
              background:
                'radial-gradient(ellipse at 50% 75%, rgba(254,240,138,0.85) 0%, rgba(249,115,22,0.58) 38%, rgba(185,28,28,0.28) 65%, transparent 82%)',
            }}
          />
          <div
            className="absolute inset-0 animate-domain-flash"
            style={{
              background:
                'radial-gradient(circle at 50% 48%, rgba(248,113,113,0.72) 0%, rgba(127,29,29,0.62) 45%, rgba(12,2,6,0.92) 86%)',
            }}
          />
          <div className="fixed top-20 left-1/2 -translate-x-1/2 text-center animate-domain-title">
            <div className="text-xs sm:text-sm tracking-[0.42em] font-semibold uppercase text-[#fecaca]">
              領域展開 · 伏魔御廚子
            </div>
            <div className="font-display text-2xl sm:text-3xl font-black tracking-[0.14em] uppercase magic-title-shadow text-[#fee2e2]">
              MALEVOLENT SHRINE
            </div>
          </div>
        </div>
      )}

      {/* Dynamic Elemental Combo Banner */}
      {hud.comboLabel && !hud.domainActive && !hud.cursorUnlocked && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 pointer-events-none text-center z-20">
          <div className="font-display text-xl sm:text-2xl font-bold tracking-[0.08em] text-[#fde68a] magic-title-shadow">
            {hud.comboLabel}
          </div>
        </div>
      )}

      {/* Bottom Perimeter Spell Medallion Hotbar (hidden while open Spellbook displays hanging ribbons) */}
      <div className={`flex flex-col items-center gap-2 pb-3 px-3 relative z-10 transition-opacity duration-150 ${hud.spellbookOpen ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
        {hud.deck === 'smallmagic' ? (
          <>
            {/* Floating sleek video-accurate Spell Nameplate directly above the ribbon */}
            <div className="flex items-center gap-2.5 flex-wrap justify-center">
              <div className="pointer-events-auto inline-flex items-center rounded-sm border border-[#c8b282]/55 bg-[#12182b]/90 overflow-hidden text-[11px]">
                <button
                  type="button"
                  tabIndex={-1}
                  onClick={(e) => {
                    e.currentTarget.blur();
                    onSetDeck('smallmagic');
                  }}
                  className="px-2.5 py-0.5 font-semibold tracking-[0.05em] bg-[#e6cf8b] text-[#1d182d] cursor-pointer"
                >
                  Small Magic (24)
                </button>
                <button
                  type="button"
                  tabIndex={-1}
                  onClick={(e) => {
                    e.currentTarget.blur();
                    onSetDeck('anime');
                  }}
                  className="px-2.5 py-0.5 font-medium tracking-[0.05em] text-[#e0d8be]/85 hover:text-[#f2e3b3] cursor-pointer"
                >
                  Anime (9)
                </button>
                <button
                  type="button"
                  tabIndex={-1}
                  onClick={(e) => {
                    e.currentTarget.blur();
                    onSetDeck('omnigod');
                  }}
                  className="px-2.5 py-0.5 font-bold tracking-[0.05em] text-[#fde68a]/90 hover:text-[#fef08a] cursor-pointer"
                >
                  OMNIGOD 103 [G]
                </button>
              </div>

              <div
                className="px-4 py-0.5 rounded-sm bg-[#12182b]/92 border border-[#d4b262]/80 text-[#fff6da] shadow-[0_6px_18px_rgba(0,0,0,0.45)] flex items-center gap-2"
              >
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: activeSmallMagicDef.glowColor, boxShadow: `0 0 8px ${activeSmallMagicDef.color}` }}
                />
                <span className="font-grimoire italic text-lg leading-tight font-semibold tracking-[0.02em]">
                  {activeSmallMagicDef.name}
                </span>
              </div>
            </div>

            {/* Centered gold-rimmed circular Ribbon Hotbar + compact Spellbook button */}
            <div className="flex items-center gap-2 sm:gap-2.5 pointer-events-auto flex-wrap justify-center px-3 py-2 rounded-full bg-[#11172a]/84 border border-[#c59d45]/65 shadow-[0_10px_28px_rgba(0,0,0,0.48)]">
              {hud.smallMagicRibbon.map((id, idx) => {
                const smId = id as SmallMagicSpellId;
                const sp = SMALL_MAGIC_MAP[smId];
                if (!sp) return null;
                const active = hud.activeSmallMagicIndex === idx;
                return (
                  <SmallMagicMedallion
                    key={`${smId}-${idx}`}
                    id={smId}
                    size="sm"
                    active={active}
                    ribbonSlot={idx + 1}
                    cooldownFrac={active ? hud.smallMagicCooldown : 0}
                    title={`${idx + 1}. ${sp.name} — ${sp.description}`}
                    onClick={() => onSelectSmallMagicSlot(idx)}
                  />
                );
              })}
              <button
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  onToggleSpellbook();
                }}
                title="Open Spellbook [Tab]"
                aria-label="Open Spellbook"
                className="ml-1 w-11 h-11 rounded-full bg-[#2a2117] hover:bg-[#3f3122] border-2 border-[#c59d45] text-[#f5e7c3] flex items-center justify-center cursor-pointer transition-transform hover:scale-105 shadow-md"
              >
                <BookOpen className="w-5 h-5 text-[#fde68a]" />
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="flex items-center gap-2.5 flex-wrap justify-center">
              <div className="pointer-events-auto inline-flex items-center rounded-sm border border-[#c8b282]/55 bg-[#151828]/88 overflow-hidden text-[11px]">
                <button
                  type="button"
                  tabIndex={-1}
                  onClick={(e) => {
                    e.currentTarget.blur();
                    onSetDeck('smallmagic');
                  }}
                  className="px-2.5 py-0.5 font-medium tracking-[0.05em] text-[#e0d8be]/85 hover:text-[#f2e3b3] cursor-pointer"
                >
                  Small Magic (24)
                </button>
                <button
                  type="button"
                  tabIndex={-1}
                  onClick={(e) => {
                    e.currentTarget.blur();
                    onSetDeck('anime');
                  }}
                  className={`px-2.5 py-0.5 font-medium tracking-[0.05em] transition-colors cursor-pointer ${
                    hud.deck === 'anime'
                      ? 'bg-[#c084fc] text-[#150c24]'
                      : 'text-[#e0d8be]/85 hover:text-[#f2e3b3]'
                  }`}
                >
                  Anime (9)
                </button>
                <button
                  type="button"
                  tabIndex={-1}
                  onClick={(e) => {
                    e.currentTarget.blur();
                    onSetDeck('omnigod');
                  }}
                  className={`px-2.5 py-0.5 font-bold tracking-[0.05em] transition-colors cursor-pointer ${
                    hud.deck === 'omnigod'
                      ? 'bg-[#fde047] text-[#1a1204]'
                      : 'text-[#fde68a]/85 hover:text-[#fef08a]'
                  }`}
                >
                  OMNIGOD 103 [G]
                </button>
              </div>

              {hud.deck === 'omnigod' && activeOmnigodDef ? (
                <div className="text-xs text-[#fff7dc] bg-[#151828]/82 border border-[#fde047]/45 rounded-sm px-2.5 py-0.5 tracking-[0.02em] flex items-center gap-1.5 flex-wrap justify-center">
                  <span className="font-display font-semibold text-[#fde68a]">
                    {activeOmnigodDef.originalName}
                  </span>
                  <span className="opacity-50">·</span>
                  <span className="text-[#e9d5ff]" dir="rtl">
                    {activeOmnigodDef.evolvedNameAr}
                  </span>
                  <span className="opacity-50">·</span>
                  <span style={{ color: activeOmnigodUniverse?.accent ?? '#fde047' }}>
                    {activeOmnigodUniverse?.name} ({activeOmnigodDef.owner})
                  </span>
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={(e) => {
                      e.currentTarget.blur();
                      onOpenOmnigod();
                    }}
                    className="pointer-events-auto mr-1 px-1.5 py-0.2 rounded-sm bg-[#fde047]/20 border border-[#fde047]/60 text-[10px] font-bold text-[#fef08a] hover:bg-[#fde047]/35 cursor-pointer"
                  >
                    اختر من 103 [O]
                  </button>
                </div>
              ) : (
                <div className="text-xs text-[#fff7dc] bg-[#151828]/72 border border-[#c8b282]/35 rounded-sm px-2.5 py-0.5 tracking-[0.03em]">
                  <span className="font-display font-semibold">{activeSpellDef.name}</span>
                  {activeSpellDef.animeOrigin && (
                    <>
                      <span className="mx-1.5 opacity-60">·</span>
                      <span className="text-[#e9d5ff]">{activeSpellDef.animeOrigin}</span>
                    </>
                  )}
                  <span className="mx-1.5 opacity-60">·</span>
                  <span className="text-[#efe7cc]/90">{activeSpellDef.shortRole}</span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 pointer-events-auto flex-wrap justify-center">
              {hud.deck === 'omnigod'
                ? hud.omnigodLoadout.map((abId, idx) => {
                    const ab = getOmnigodAbilityById(abId);
                    const u = UNIVERSES.find((item) => item.id === ab.universe);
                    const accent = u?.accent ?? '#fde047';
                    const active = hud.activeOmnigodIndex === idx;
                    const cdFrac = active ? hud.omnigodCooldown : 0;
                    const shortTitle =
                      ab.originalName.length > 13 ? `${ab.originalName.slice(0, 12)}…` : ab.originalName;
                    const shortUni =
                      ab.universe === 'jjk'
                        ? 'JJK'
                        : ab.universe === 'naruto'
                          ? 'Naruto'
                          : ab.universe === 'chainsaw'
                            ? 'CSM'
                            : ab.universe === 'onepiece'
                              ? 'One Piece'
                              : ab.universe === 'dragonball'
                                ? 'DB'
                                : ab.universe === 'jojo'
                                  ? 'JoJo'
                                  : 'Bleach';
                    return (
                      <button
                        key={`${abId}-${idx}`}
                        type="button"
                        tabIndex={-1}
                        title={`${idx + 1}. ${ab.originalName} — ${ab.evolvedNameAr} (${ab.owner})`}
                        onClick={(e) => {
                          e.currentTarget.blur();
                          onSelectOmnigodSlot(idx);
                        }}
                        className="relative w-[82px] h-12 rounded-sm flex flex-col items-center justify-center px-1.5 cursor-pointer transition-transform overflow-hidden"
                        style={{
                          backgroundColor: active ? '#281e0a' : '#151828e0',
                          border: `${active ? 2 : 1}px solid ${active ? accent : `${accent}66`}`,
                          boxShadow: active ? `0 0 14px ${accent}88` : 'none',
                          transform: active ? 'translateY(-3px) scale(1.04)' : 'none',
                        }}
                      >
                        <span
                          className="text-[9px] font-bold leading-none mb-0.5 tabular-nums truncate w-full text-center"
                          style={{ color: accent }}
                        >
                          {idx + 1} · {shortUni}
                        </span>
                        <span className="text-[10px] font-semibold text-[#fff7dc] leading-tight truncate w-full text-center">
                          {shortTitle}
                        </span>
                        {cdFrac > 0.01 && (
                          <div
                            className="absolute inset-x-0 bottom-0 bg-black/55 pointer-events-none"
                            style={{ height: `${Math.round(cdFrac * 100)}%` }}
                          />
                        )}
                      </button>
                    );
                  })
                : deckSpells.map((spell) => (
                    <SpellMedallion
                      key={spell.id}
                      id={spell.id}
                      slot={spell.slot}
                      size="md"
                      active={hud.activeSpell === spell.id}
                      cooldownFrac={hud.cooldowns[spell.id]}
                      title={`${spell.slot}. ${spell.name}${spell.animeOrigin ? ` (${spell.animeOrigin})` : ''} — ${spell.shortRole}`}
                      onClick={() => onSelectSpell(spell.id)}
                    />
                  ))}
            </div>
          </>
        )}

        {hud.showControlsHint && (
          <div className="pt-0.5 text-center text-[11px] text-[#fff8dc]/90 magic-text-shadow">
            Move mouse to look · 1-9/Wheel Spell · Tab Spellbook · Ctrl Free Cursor · T Transform · G Deck · O Omnigod · LMB Cast · R Reset
          </div>
        )}
      </div>
    </div>
  );
};
