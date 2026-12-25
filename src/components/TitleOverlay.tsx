import React from 'react';
import { Crown } from 'lucide-react';
import { SPELLS } from '../game/spells';
import { GameMode } from '../game/types';
import { SpellMedallion } from './SpellIcons';

interface TitleOverlayProps {
  selectedMode: GameMode;
  onSelectMode: (mode: GameMode) => void;
  onStart: (mode: GameMode) => void;
  onOpenOmnigod: () => void;
}

const MODE_OPTIONS: Array<{ id: GameMode; label: string }> = [
  { id: 'sandbox', label: 'Sandbox' },
  { id: 'duel', label: '1v1 Duel' },
  { id: 'boss', label: 'Boss Fight' },
];

export const TitleOverlay: React.FC<TitleOverlayProps> = ({
  selectedMode,
  onSelectMode,
  onStart,
  onOpenOmnigod,
}) => {
  return (
    <div className="fixed inset-0 z-10 pointer-events-none flex flex-col justify-between">
      {/* Upper-left single-line title lockup matching Small Magic's exact composition */}
      <div className="pt-[12vh] pl-[5.5vw]">
        <h1
          className="font-display font-bold tracking-[0.07em] text-[#f2e2b0] magic-title-shadow select-none leading-none whitespace-nowrap uppercase"
          style={{ fontSize: 'clamp(2.8rem, 4.9vw, 4.65rem)' }}
        >
          Small Magic
        </h1>

        {/* Iconic circular bronze-rimmed elemental spell medallion row directly under title */}
        <div className="mt-5 flex items-center gap-3">
          {SPELLS.slice(0, 7).map((spell) => (
            <SpellMedallion key={spell.id} id={spell.id} size="sm" muted />
          ))}
        </div>

        {/* Clean mode selector & primary Play CTA matching the painted fantasy register */}
        <div className="mt-7 pointer-events-auto flex flex-col items-start gap-3">
          <div className="flex items-center gap-2" role="group" aria-label="Game Mode">
            {MODE_OPTIONS.map((m) => {
              const active = selectedMode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onSelectMode(m.id)}
                  className={`px-3.5 py-1.5 rounded-sm text-xs font-medium tracking-[0.07em] uppercase transition-colors cursor-pointer whitespace-nowrap shrink-0 border ${
                    active
                      ? 'bg-[#2c254d]/92 text-[#f2e2b0] border-[#e6cf8b]'
                      : 'bg-[#1a2036]/62 text-[#e0d8be]/90 border-[#c8b282]/40 hover:border-[#e6cf8b] hover:text-[#f2e2b0]'
                  }`}
                >
                  {m.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              type="button"
              data-start="true"
              onClick={() => onStart(selectedMode)}
              className="font-display px-8 py-2.5 rounded-sm bg-[#e6cf8b] hover:bg-[#f5e6ba] text-[#1d182d] text-sm font-bold tracking-[0.14em] uppercase transition-colors cursor-pointer shadow-[0_6px_22px_rgba(12,16,30,0.52)] border border-[#fff2c2] whitespace-nowrap shrink-0"
            >
              Play {MODE_OPTIONS.find((m) => m.id === selectedMode)?.label}
            </button>
            <button
              type="button"
              onClick={onOpenOmnigod}
              className="font-display px-5 py-2.5 rounded-sm bg-[#211906]/90 hover:bg-[#3c2b0a] text-[#fde68a] text-xs font-bold tracking-[0.1em] uppercase transition-colors cursor-pointer shadow-[0_6px_22px_rgba(12,16,30,0.52)] border border-[#fde047]/75 flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <Crown className="w-4 h-4 text-[#fde047]" />
              <span>Omnigod Encyclopedia</span>
            </button>
          </div>
        </div>
      </div>

      {/* Flat borderless inline control hint matching Small Magic's exact bottom strip */}
      <div className="pb-4 px-4 text-center text-[11px] sm:text-xs text-[#f2ecd8]/92 tracking-[0.02em] magic-text-shadow">
        Move mouse to look · WASD move · Shift dash/sprint · Space jump · LMB cast (hold for more) · G Anime Powers · 1–9 or wheel · Tab Book of Spells · V view · P pauses
      </div>
    </div>
  );
};
