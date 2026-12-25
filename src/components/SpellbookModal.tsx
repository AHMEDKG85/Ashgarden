import React, { useState } from 'react';
import { Crown, X } from 'lucide-react';
import { ANIME_SPELLS, ELEMENTAL_COMBOS, ELEMENTAL_SPELLS } from '../game/spells';
import { SMALL_MAGIC_MAP, SMALL_MAGIC_SPELLS, SmallMagicSpellId } from '../game/smallMagicSpells';
import { SpellDeck, SpellId } from '../game/types';
import { SmallMagicMedallion, SmallMagicSketch } from './SmallMagicIcons';
import { SpellMedallion } from './SpellIcons';

interface SpellbookModalProps {
  activeDeck: SpellDeck;
  activeSpell: SpellId;
  smallMagicRibbon: SmallMagicSpellId[];
  activeSmallMagicIndex: number;
  onSelectSpell: (id: SpellId) => void;
  onEquipSmallMagic: (id: SmallMagicSpellId, ribbonSlot?: number) => void;
  onOpenOmnigod: () => void;
  onClose: () => void;
}

export const SpellbookModal: React.FC<SpellbookModalProps> = ({
  activeDeck,
  activeSpell,
  smallMagicRibbon,
  activeSmallMagicIndex,
  onSelectSpell,
  onEquipSmallMagic,
  onOpenOmnigod,
  onClose,
}) => {
  const [tab, setTab] = useState<'smallmagic' | 'elemental' | 'anime'>(
    activeDeck === 'anime' ? 'anime' : activeDeck === 'elemental' ? 'elemental' : 'smallmagic',
  );

  const initialSelected: SmallMagicSpellId =
    smallMagicRibbon[activeSmallMagicIndex] ?? 'blue';
  const [selectedId, setSelectedId] = useState<SmallMagicSpellId>(initialSelected);

  const selectedDef = SMALL_MAGIC_MAP[selectedId];
  const equippedIndex = smallMagicRibbon.indexOf(selectedId);
  const shownLegacySpells = tab === 'elemental' ? ELEMENTAL_SPELLS : ANIME_SPELLS;

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-2 sm:p-4 bg-[#101628]/62">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Small Magic Spellbook"
        className="relative w-full max-w-[1060px] flex flex-col items-center"
      >
        {/* Subtle floating deck selector tabs above the open book */}
        <div className="flex items-center gap-1.5 mb-2 flex-wrap justify-center">
          <button
            type="button"
            onClick={() => setTab('smallmagic')}
            className={`px-3.5 py-1 rounded-sm text-xs font-semibold tracking-[0.06em] border cursor-pointer transition-colors ${
              tab === 'smallmagic'
                ? 'bg-[#e8d6b2] text-[#281e12] border-[#fff5d6]'
                : 'bg-[#1a2238]/90 text-[#e8d9b8] border-[#c59d45]/50 hover:border-[#f2e3b3]'
            }`}
          >
            Small Magic (24)
          </button>
          <button
            type="button"
            onClick={() => setTab('anime')}
            className={`px-3.5 py-1 rounded-sm text-xs font-semibold tracking-[0.06em] border cursor-pointer transition-colors ${
              tab === 'anime'
                ? 'bg-[#c084fc] text-[#150c24] border-[#f3e8ff]'
                : 'bg-[#1a2238]/90 text-[#e8d9b8] border-[#c59d45]/50 hover:border-[#c084fc]'
            }`}
          >
            Anime (9)
          </button>
          <button
            type="button"
            onClick={() => setTab('elemental')}
            className={`px-3.5 py-1 rounded-sm text-xs font-semibold tracking-[0.06em] border cursor-pointer transition-colors ${
              tab === 'elemental'
                ? 'bg-[#e6cf8b] text-[#1d182d] border-[#fff2c2]'
                : 'bg-[#1a2238]/90 text-[#e8d9b8] border-[#c59d45]/50 hover:border-[#e6cf8b]'
            }`}
          >
            Elemental (9)
          </button>
          <button
            type="button"
            onClick={onOpenOmnigod}
            className="px-3 py-1 rounded-sm text-xs font-bold tracking-[0.06em] border border-[#fde047]/70 bg-[#2a1f08]/95 hover:bg-[#46330d] text-[#fde68a] flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Crown className="w-3.5 h-3.5 text-[#fde047]" />
            <span>Omnigod (103)</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Spellbook"
            className="ml-1 w-7 h-7 rounded-sm bg-[#1a2238]/92 border border-[#c59d45]/60 hover:border-[#fef08a] flex items-center justify-center text-[#f2e3b3] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Open Leather-Bound Tome */}
        <div
          className="relative w-full rounded-[10px] p-2 sm:p-2.5 shadow-[0_28px_70px_rgba(0,0,0,0.68)]"
          style={{
            background: 'linear-gradient(135deg, #2b3556 0%, #3d3328 24%, #2d251e 50%, #3a3026 76%, #293654 100%)',
            border: '2px solid #8a6e38',
          }}
        >
          {/* Decorative stacked parchment page thickness on outer left & right edges */}
          <div className="relative rounded-[6px] overflow-hidden border border-[#8e7448] bg-[#cab58d]">
            {tab === 'smallmagic' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 min-h-[540px] max-h-[78vh] overflow-y-auto md:overflow-hidden">
                {/* === LEFT PAGE: "Spells" 4x6 Grimoire Grid === */}
                <div className="relative parchment-page px-5 sm:px-8 pt-5 pb-6 text-[#2d2318] border-b md:border-b-0 md:border-r border-[#8d744a]/65">
                  {/* Spine inner shadow on right edge */}
                  <div
                    className="hidden md:block absolute top-0 right-0 bottom-0 w-9 pointer-events-none"
                    style={{
                      background:
                        'linear-gradient(90deg, transparent 0%, rgba(56,39,20,0.12) 60%, rgba(42,28,14,0.34) 100%)',
                    }}
                  />

                  {/* Top heading + handwritten marginalia + cat doodle */}
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div>
                      <h2 className="font-grimoire italic text-4xl sm:text-[42px] leading-none text-[#2c2216] tracking-[0.01em]">
                        Spells
                      </h2>
                      <svg viewBox="0 0 130 10" className="w-28 h-2.5 mt-0.5 text-[#3b2f21]">
                        <path
                          d="M2 5C34 2 84 6 126 3"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                        />
                        <path
                          d="M8 8C42 6 88 9 114 7"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="0.9"
                          strokeLinecap="round"
                          opacity="0.7"
                        />
                      </svg>
                    </div>

                    <div className="flex items-center gap-1.5 pt-1 pr-1">
                      <div className="text-right leading-tight">
                        <div className="font-hand text-sm sm:text-[15px] text-[#4d3f2e]">
                          twenty-four of them, so far.
                        </div>
                        <div className="font-hand text-sm text-[#991b1b] flex items-center justify-end gap-1">
                          <span>the cat ate one.</span>
                          <span aria-hidden="true">→</span>
                        </div>
                      </div>
                      {/* Cute inked cat doodle matching screenshot */}
                      <svg viewBox="0 0 42 46" className="w-9 h-10 shrink-0 text-[#3c3022]" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M13 18L11 9L18 14C20 13.5 23 13.5 25 14L31 9L29 18" />
                        <ellipse cx="21" cy="21" rx="9" ry="7.5" fill="#f1e5ca" />
                        <circle cx="18" cy="20" r="1" fill="currentColor" />
                        <circle cx="24" cy="20" r="1" fill="currentColor" />
                        <path d="M20 23L21 24L22 23" />
                        <path d="M13 29C12 36 14 42 21 42C28 42 30 36 29 29C27 26 15 26 13 29Z" fill="#f1e5ca" />
                        <path d="M29 38C35 39 38 35 36 29" />
                      </svg>
                    </div>
                  </div>

                  {/* 4×6 Medallion Grid (24 exact Small Magic spells) */}
                  <div className="grid grid-cols-6 gap-x-2 sm:gap-x-3 gap-y-5 mt-2 relative z-10">
                    {SMALL_MAGIC_SPELLS.map((sp) => {
                      const ribIdx = smallMagicRibbon.indexOf(sp.id);
                      const isSelected = sp.id === selectedId;
                      return (
                        <div key={sp.id} className="relative flex flex-col items-center">
                          {/* Handwritten marginalia notes above key spells */}
                          {sp.marginalia && (
                            <span
                              className="absolute -top-4 left-1/2 -translate-x-1/2 whitespace-nowrap font-hand text-[12px] sm:text-[13px] leading-none pointer-events-none select-none z-20"
                              style={{
                                color: sp.marginalia.color,
                                transform: `translateX(-50%) rotate(${sp.marginalia.rotate ?? 0}deg)`,
                              }}
                            >
                              {sp.marginalia.text}
                            </span>
                          )}

                          {/* Hand-drawn ink circle around the selected spell (like Blue in screenshot) */}
                          <div className="relative">
                            {isSelected && (
                              <svg
                                viewBox="0 0 84 84"
                                className="absolute -inset-2.5 w-[calc(100%+20px)] h-[calc(100%+20px)] pointer-events-none text-[#2c2216]"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.7"
                                strokeLinecap="round"
                              >
                                <path d="M44 6C65 7 78 23 76 44C74 64 59 77 39 76C18 75 6 60 8 39C10 19 26 5 46 8" />
                                <path d="M48 9C66 13 75 28 73 46" opacity="0.55" strokeWidth="1.1" />
                              </svg>
                            )}
                            <SmallMagicMedallion
                              id={sp.id}
                              size="sm"
                              active={isSelected}
                              ribbonSlot={ribIdx >= 0 ? ribIdx + 1 : undefined}
                              showIvy
                              showStar={Boolean(sp.starBadge)}
                              title={`${sp.name} — Click to inspect`}
                              onClick={() => setSelectedId(sp.id)}
                            />
                          </div>

                          <span className="font-grimoire text-[11px] sm:text-[12px] text-[#3a2e20] mt-2 leading-tight text-center">
                            {sp.name}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Bottom-left marginalia (bucket doodle + "lost: one bucket (see Singularity)") */}
                  <div className="flex items-end justify-between mt-6 pt-2 text-[#453624]">
                    <div className="font-grimoire text-[11px] tracking-[0.22em] opacity-55">
                      ᚦᛉ ᚫ ᛇᛟ ᚹᛈ
                    </div>
                    <div className="flex items-center gap-1.5 font-hand text-[13px] text-[#991b1b]">
                      <span aria-hidden="true" className="text-[#4a3b2a]">☞</span>
                      <svg viewBox="0 0 24 24" className="w-5 h-5 text-[#4a3b2a]" fill="none" stroke="currentColor" strokeWidth="1.3">
                        <path d="M5 9H19L17 20H7L5 9Z" />
                        <path d="M7 9C7 4 17 4 17 9" />
                      </svg>
                      <span className="leading-none">
                        lost: <span className="underline">one bucket.</span>
                        <span className="block text-[11px] text-[#5e4d37]">(see Singularity)</span>
                      </span>
                    </div>
                    <div className="font-grimoire italic text-xs text-[#69553b]">i</div>
                  </div>
                </div>

                {/* === RIGHT PAGE: Selected Spell Inspection, Rune Circle, Sketch & Ribbon Binding === */}
                <div className="relative parchment-page px-6 sm:px-9 pt-5 pb-6 text-[#2d2318] flex flex-col justify-between">
                  {/* Spine inner shadow on left edge */}
                  <div
                    className="hidden md:block absolute top-0 left-0 bottom-0 w-9 pointer-events-none"
                    style={{
                      background:
                        'linear-gradient(270deg, transparent 0%, rgba(56,39,20,0.12) 60%, rgba(42,28,14,0.34) 100%)',
                    }}
                  />

                  <div className="relative z-10">
                    {/* Upper section: Spell Name & Description + Ornate Magic Rune Circle */}
                    <div className="grid grid-cols-1 sm:grid-cols-[1fr_190px] gap-4 items-start">
                      <div>
                        <h3 className="font-grimoire italic text-4xl sm:text-[42px] leading-none text-[#2c2216]">
                          {selectedDef.name}
                        </h3>
                        <svg viewBox="0 0 130 12" className="w-28 h-3 mt-0.5 text-[#3b2f21]">
                          <path
                            d="M2 6C36 2 84 8 118 4C126 3 128 8 122 9"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.4"
                            strokeLinecap="round"
                          />
                        </svg>

                        <p className="font-grimoire italic text-[17px] leading-snug text-[#2f2419] mt-4">
                          {selectedDef.description}
                        </p>

                        <div className="mt-4 space-y-1">
                          {selectedDef.controls.map((line, i) => (
                            <p key={i} className="font-grimoire italic text-[15px] text-[#3a2d1f]">
                              — {line}
                            </p>
                          ))}
                        </div>

                        <div className="mt-4 flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              onEquipSmallMagic(selectedId);
                              onClose();
                            }}
                            className="px-3.5 py-1.5 rounded-sm bg-[#2b2217] hover:bg-[#403222] text-[#f5e7c3] font-grimoire text-sm tracking-[0.04em] border border-[#8e7448] cursor-pointer transition-colors"
                          >
                            Cast {selectedDef.name}
                          </button>
                          <div className="flex items-center gap-1 text-[11px] font-grimoire text-[#5c4932]">
                            <span>Damage {selectedDef.damage}</span>
                            <span>·</span>
                            <span>Radius {selectedDef.radius}m</span>
                          </div>
                        </div>
                      </div>

                      {/* Ornate concentric rune diagram framing the selected medallion */}
                      <div className="relative mx-auto w-[184px] h-[184px] flex items-center justify-center shrink-0">
                        <svg viewBox="0 0 200 200" className="absolute inset-0 w-full h-full text-[#3d3123]" fill="none" stroke="currentColor">
                          {/* Hairline drafting crosshairs */}
                          <line x1="100" y1="2" x2="100" y2="198" strokeWidth="0.6" opacity="0.45" />
                          <line x1="2" y1="100" x2="198" y2="100" strokeWidth="0.6" opacity="0.45" />
                          {/* Outer rune circles */}
                          <circle cx="100" cy="100" r="82" strokeWidth="1.5" />
                          <circle cx="100" cy="100" r="76" strokeWidth="0.9" />
                          <circle cx="100" cy="100" r="61" strokeWidth="1.2" />
                          {/* Inscribed octagram star */}
                          <polygon points="100,26 152,152 26,100 152,48 100,174 48,48 174,100 48,152" strokeWidth="0.7" opacity="0.6" />
                          <circle cx="100" cy="100" r="46" strokeWidth="1" strokeDasharray="3 2" />
                          {/* Arcane glyphs placed around the outer track */}
                          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg, idx) => {
                            const runes = ['ᚠ', 'ᚢ', 'ᚦ', 'ᚨ', 'ᚱ', 'ᚲ', 'ᚷ', 'ᚹ', 'ᚺ', 'ᛃ', 'ᛉ', 'ᛟ'];
                            return (
                              <text
                                key={deg}
                                x="100"
                                y="33"
                                textAnchor="middle"
                                fontSize="9.5"
                                fill="#2d2318"
                                transform={`rotate(${deg} 100 100)`}
                              >
                                {runes[idx]}
                              </text>
                            );
                          })}
                        </svg>
                        <SmallMagicMedallion id={selectedId} size="lg" active showIvy />
                      </div>
                    </div>

                    {/* Lower section: Hand-drawn ink sketch + tiny study diagrams */}
                    <div className="grid grid-cols-[1fr_92px] gap-2 items-center mt-2">
                      <div className="max-w-[300px]">
                        <SmallMagicSketch kind={selectedDef.sketch} />
                      </div>
                      <div className="hidden sm:flex flex-col items-center gap-3 opacity-70">
                        <svg viewBox="0 0 80 80" className="w-16 h-16 text-[#4b3c2c]" fill="none" stroke="currentColor" strokeWidth="0.9">
                          <circle cx="40" cy="40" r="24" />
                          <circle cx="40" cy="40" r="14" strokeDasharray="3 2" />
                          <circle cx="40" cy="40" r="32" strokeDasharray="2 3" />
                        </svg>
                        <svg viewBox="0 0 80 80" className="w-14 h-14 text-[#4b3c2c]" fill="none" stroke="currentColor" strokeWidth="0.9">
                          <polygon points="40,8 66,24 66,56 40,72 14,56 14,24" />
                          <line x1="40" y1="8" x2="40" y2="72" />
                          <line x1="14" y1="24" x2="66" y2="56" />
                          <line x1="66" y1="24" x2="14" y2="56" />
                        </svg>
                      </div>
                    </div>
                  </div>

                  {/* Ribbon Slot Selector Footer ("tied to ribbon (N)") */}
                  <div className="relative z-10 flex items-center justify-between gap-2 pt-2 border-t border-[#9a8158]/30 mt-2">
                    <div className="font-grimoire italic text-xs text-[#69553b]">xxi</div>
                    <div className="flex items-center gap-1.5 flex-wrap justify-end">
                      <span className="font-hand text-base text-[#3b2f21] mr-1">
                        {equippedIndex >= 0
                          ? `tied to ribbon (${equippedIndex + 1})`
                          : 'tie to ribbon:'}
                      </span>
                      {Array.from({ length: 9 }, (_, i) => {
                        const slotNum = i + 1;
                        const bound = equippedIndex === i;
                        const cur = smallMagicRibbon[i];
                        return (
                          <button
                            key={slotNum}
                            type="button"
                            onClick={() => onEquipSmallMagic(selectedId, i)}
                            title={`Bind ${selectedDef.name} to ribbon slot ${slotNum} (replaces ${SMALL_MAGIC_MAP[cur]?.name ?? 'empty'})`}
                            className={`w-6 h-6 rounded-full text-[11px] font-bold tabular-nums border cursor-pointer transition-transform ${
                              bound
                                ? 'bg-[#1a2238] text-[#fef08a] border-[#c59d45] scale-110'
                                : 'bg-[#dfd0b1] text-[#3c2f20] border-[#8e7448]/70 hover:bg-[#c8b288]'
                            }`}
                          >
                            {slotNum}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              /* Legacy Anime (9) & Elemental (9) Spread inside the same parchment tome */
              <div className="parchment-page p-6 max-h-[76vh] overflow-y-auto text-[#2d2318]">
                <h2 className="font-grimoire italic text-3xl text-[#2c2216] mb-3">
                  {tab === 'anime' ? 'Anime Powers (9)' : 'Elemental Magic (9)'}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {shownLegacySpells.map((spell) => {
                    const selected = spell.id === activeSpell;
                    return (
                      <button
                        key={spell.id}
                        type="button"
                        onClick={() => {
                          onSelectSpell(spell.id);
                          onClose();
                        }}
                        className={`text-left p-3 rounded-sm border transition-colors cursor-pointer flex items-start gap-3 ${
                          selected
                            ? 'bg-[#2b2217] text-[#f5e7c3] border-[#8e7448]'
                            : 'bg-[#f4ebd6]/85 text-[#2d2318] border-[#9a8158]/50 hover:border-[#3c2f20]'
                        }`}
                      >
                        <div className="shrink-0 mt-0.5">
                          <SpellMedallion id={spell.id} size="sm" active={selected} slot={spell.slot} />
                        </div>
                        <div className="min-w-0">
                          <div className="font-display text-sm font-semibold">{spell.name}</div>
                          {spell.animeOrigin && (
                            <div className="text-[10px] uppercase tracking-[0.08em] opacity-75 mt-0.5">
                              {spell.animeOrigin}
                            </div>
                          )}
                          <div className="text-xs opacity-90 mt-0.5">{spell.shortRole}</div>
                          <div className="text-[11px] opacity-75 mt-1">{spell.chargeEffect}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-5 pt-4 border-t border-[#8d744a]/40">
                  <h3 className="font-grimoire italic text-xl mb-2">Elemental &amp; Domain Reactions</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {ELEMENTAL_COMBOS.map((combo) => (
                      <div
                        key={combo.id}
                        className="flex flex-col gap-0.5 py-2 px-3 rounded-sm bg-[#2b2217]/90 text-[#f5e7c3] border border-[#8e7448]/60"
                      >
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="text-xs font-semibold" style={{ color: combo.color }}>
                            {combo.name}
                          </span>
                          <span className="text-[11px] opacity-80 tabular-nums">+{combo.bonusScore}</span>
                        </div>
                        <p className="text-[11px] opacity-85">{combo.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Hanging silk ribbon bookmarks dangling beneath the book cover */}
          <div className="absolute -bottom-7 left-1/2 -translate-x-1/2 -z-10 flex items-start gap-7 sm:gap-10 pointer-events-none">
            {smallMagicRibbon.slice(0, 7).map((id, i) => {
              const color = SMALL_MAGIC_MAP[id]?.ribbonColor ?? '#2563eb';
              return (
                <div
                  key={`${id}-${i}`}
                  className="w-3.5 sm:w-4 h-9 sm:h-10 shadow-md"
                  style={{
                    backgroundColor: color,
                    clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 78%, 0 100%)',
                    transform: `translateY(${i % 2 === 0 ? 0 : 4}px)`,
                  }}
                />
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
