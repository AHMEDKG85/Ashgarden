import React from 'react';
import { EndRunSummary, GameMode, GameState } from '../game/types';

interface StatusModalProps {
  state: GameState;
  mode: GameMode;
  summary: EndRunSummary | null;
  score: number;
  bestScore: number;
  destroyedBlocks: number;
  onResume: () => void;
  onRestart: (mode: GameMode) => void;
  onTitle: () => void;
}

export const StatusModal: React.FC<StatusModalProps> = ({
  state,
  mode,
  summary,
  score,
  bestScore,
  destroyedBlocks,
  onResume,
  onRestart,
  onTitle,
}) => {
  if (state !== 'paused' && state !== 'gameover') return null;

  const isVictory = state === 'gameover' && summary?.outcome === 'victory';
  const isDefeat = state === 'gameover' && summary?.outcome === 'defeat';

  const heading =
    state === 'paused'
      ? 'Paused'
      : isVictory
        ? mode === 'boss'
          ? 'Hyperion Vanquished'
          : 'Duel Won'
        : 'Defeated';

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-[#0f1324]/72">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={heading}
        className="w-full max-w-md rounded-md border border-[#d4b777]/70 bg-[#1b2038] text-[#f2e3b3] shadow-[0_24px_60px_rgba(0,0,0,0.68)] p-6 text-center"
      >
        <h2 className="font-display text-3xl font-bold tracking-[0.06em]">{heading}</h2>
        <p className="text-xs text-[#d6cfa8]/80 mt-1 uppercase tracking-[0.12em]">
          {mode === 'sandbox' ? 'Sandbox Meadow' : mode === 'duel' ? '1v1 Wizard Duel' : 'Hyperion Boss Fight'}
        </p>

        <div className="mt-5 grid grid-cols-3 gap-2.5 border-y border-[#c8b282]/25 py-4">
          <div>
            <div className="text-[10px] uppercase tracking-[0.12em] text-[#c8b282]/80">Score</div>
            <div className="font-display text-xl font-bold tabular-nums mt-0.5">
              {summary ? summary.score : score}
            </div>
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-[0.12em] text-[#c8b282]/80">Best</div>
            <div className="font-display text-xl font-bold tabular-nums mt-0.5">
              {summary ? summary.bestScore : bestScore}
            </div>
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-[0.12em] text-[#c8b282]/80">
              {isDefeat ? 'Boss HP' : 'Shattered'}
            </div>
            <div className="font-display text-xl font-bold tabular-nums mt-0.5">
              {isDefeat && summary ? summary.enemyHpRemaining : summary ? summary.destroyedBlocks : destroyedBlocks}
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-2.5">
          {state === 'paused' ? (
            <button
              type="button"
              onClick={onResume}
              className="font-display w-full py-2.5 rounded-sm bg-[#e6cf8b] hover:bg-[#f2e3b3] text-[#1e1a2e] text-sm font-bold tracking-[0.12em] uppercase cursor-pointer transition-colors"
            >
              Resume
            </button>
          ) : (
            <button
              type="button"
              data-start="true"
              onClick={() => onRestart(mode)}
              className="font-display w-full py-2.5 rounded-sm bg-[#e6cf8b] hover:bg-[#f2e3b3] text-[#1e1a2e] text-sm font-bold tracking-[0.12em] uppercase cursor-pointer transition-colors"
            >
              {isVictory ? 'Play Again' : 'Try Again'}
            </button>
          )}

          <button
            type="button"
            onClick={() => onRestart(mode)}
            className="w-full py-2 rounded-sm bg-[#252c4a] hover:bg-[#313a60] border border-[#c8b282]/40 text-[#f2e3b3] text-xs font-medium tracking-[0.1em] uppercase cursor-pointer transition-colors"
          >
            Restart Match
          </button>

          <button
            type="button"
            onClick={onTitle}
            className="w-full py-2 rounded-sm border border-[#c8b282]/25 hover:border-[#c8b282]/60 text-[#d6cfa8] text-xs font-medium tracking-[0.1em] uppercase cursor-pointer transition-colors"
          >
            Title Screen
          </button>
        </div>
      </div>
    </div>
  );
};
