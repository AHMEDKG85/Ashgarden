import { useEffect, useRef, useState } from 'react';
import { GameHud } from './components/GameHud';
import { OmnigodModal } from './components/OmnigodModal';
import { SpellbookModal } from './components/SpellbookModal';
import { StatusModal } from './components/StatusModal';
import { TitleOverlay } from './components/TitleOverlay';
import { SmallMagicEngine } from './game/engine';
import { EndRunSummary, GameMode, HudSnapshot } from './game/types';

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<SmallMagicEngine | null>(null);
  const [selectedMode, setSelectedMode] = useState<GameMode>('sandbox');
  const [hud, setHud] = useState<HudSnapshot | null>(null);
  const [summary, setSummary] = useState<EndRunSummary | null>(null);
  const [omnigodOpen, setOmnigodOpen] = useState(false);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    const engine = new SmallMagicEngine(el, {
      onHudUpdate: (snapshot) => setHud(snapshot),
      onRunEnd: (endSummary) => setSummary(endSummary),
    });
    engineRef.current = engine;

    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      const m = params.get('mode');
      const startMode: GameMode = m === 'boss' ? 'boss' : m === 'duel' ? 'duel' : 'sandbox';
      setSelectedMode(startMode);
      engine.startGame(startMode);
    }

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.code === 'KeyO' && !e.repeat) {
        setOmnigodOpen((prev) => {
          const next = !prev;
          if (next) document.exitPointerLock?.();
          return next;
        });
      } else if (e.code === 'Escape' && omnigodOpen) {
        setOmnigodOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [omnigodOpen]);

  const handleOpenOmnigod = () => {
    document.exitPointerLock?.();
    setOmnigodOpen(true);
  };

  const handleStart = (mode: GameMode) => {
    setSummary(null);
    setOmnigodOpen(false);
    setSelectedMode(mode);
    engineRef.current?.startGame(mode);
  };

  return (
    <main className="relative w-full h-full overflow-hidden bg-[#35476e]">
      {/* Isolated WebGL mount container outside sibling HUD overlays */}
      <div
        ref={mountRef}
        className={`fixed inset-0 w-full h-full ${
          hud?.state === 'playing' && !hud.spellbookOpen && !omnigodOpen && !hud.cursorUnlocked
            ? 'cursor-hidden'
            : ''
        }`}
      />

      {hud?.state === 'title' && (
        <TitleOverlay
          selectedMode={selectedMode}
          onSelectMode={setSelectedMode}
          onStart={handleStart}
          onOpenOmnigod={handleOpenOmnigod}
        />
      )}

      {hud && hud.state !== 'title' && (
        <GameHud
          hud={hud}
          omnigodOpen={omnigodOpen}
          onSelectSpell={(id) => engineRef.current?.selectSpell(id)}
          onSelectSmallMagicSlot={(idx) => engineRef.current?.selectSmallMagicSlot(idx)}
          onSelectOmnigodSlot={(idx) => engineRef.current?.selectOmnigodSlot(idx)}
          onCyclePhase={() => engineRef.current?.cycleTransformationPhase()}
          onToggleCursor={() => engineRef.current?.toggleCursorUnlock()}
          onToggleDeck={() => engineRef.current?.toggleDeck()}
          onSetDeck={(deck) => engineRef.current?.setDeck(deck)}
          onToggleSpellbook={() => engineRef.current?.toggleSpellbook()}
          onOpenOmnigod={handleOpenOmnigod}
          onCycleCamera={() => engineRef.current?.cycleCameraView()}
          onResetWorld={() => engineRef.current?.resetWorld()}
          onToggleMute={() => engineRef.current?.toggleMute()}
          onPause={() => engineRef.current?.setPaused(true)}
          onToggleHint={() => engineRef.current?.toggleControlsHint()}
        />
      )}

      {hud?.state === 'playing' && hud.spellbookOpen && !omnigodOpen && (
        <SpellbookModal
          activeDeck={hud.deck}
          activeSpell={hud.activeSpell}
          smallMagicRibbon={hud.smallMagicRibbon as import('./game/smallMagicSpells').SmallMagicSpellId[]}
          activeSmallMagicIndex={hud.activeSmallMagicIndex}
          onSelectSpell={(id) => engineRef.current?.selectSpell(id)}
          onEquipSmallMagic={(id, slot) => engineRef.current?.equipSmallMagicSpell(id, slot)}
          onOpenOmnigod={() => {
            engineRef.current?.toggleSpellbook();
            handleOpenOmnigod();
          }}
          onClose={() => engineRef.current?.toggleSpellbook()}
        />
      )}

      {omnigodOpen && (
        <OmnigodModal
          onClose={() => setOmnigodOpen(false)}
          equippedLoadout={hud?.omnigodLoadout}
          transformationPhase={hud?.transformationPhase}
          onEquipAbility={(id, castNow) => {
            engineRef.current?.equipOmnigodAbility(id, castNow);
            if (castNow) setOmnigodOpen(false);
          }}
          onEquipUniverse={(u) => {
            engineRef.current?.equipOmnigodUniverse(u);
          }}
          onSetPhase={(phase) => {
            engineRef.current?.setTransformationPhase(phase);
          }}
        />
      )}

      {hud && !omnigodOpen && (
        <StatusModal
          state={hud.state}
          mode={hud.mode}
          summary={summary}
          score={hud.score}
          bestScore={hud.bestScore}
          destroyedBlocks={hud.destroyedBlocks}
          onResume={() => engineRef.current?.setPaused(false)}
          onRestart={handleStart}
          onTitle={() => {
            setSummary(null);
            engineRef.current?.returnToTitle();
          }}
        />
      )}
    </main>
  );
}
