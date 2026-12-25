import React from 'react';
import { SpellId } from '../game/types';

interface SpellGlyphProps {
  id: SpellId;
  className?: string;
}

const ANIME_IDS = new Set<SpellId>([
  'hollow_purple',
  'malevolent_shrine',
  'unlimited_void',
  'bajrang_gun',
  'jet_gatling',
  'kamehameha',
  'rasenshuriken',
  'getsuga_tenshou',
  'amaterasu',
]);

export const SpellGlyph: React.FC<SpellGlyphProps> = ({ id, className = 'w-6 h-6' }) => {
  switch (id) {
    case 'lightning':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="g-bolt" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="45%" stopColor="#7dd3fc" />
              <stop offset="100%" stopColor="#2563eb" />
            </linearGradient>
          </defs>
          <path d="M13.8 1.8L4.6 13.2h5.8l-1.3 9L19.4 10.2h-6.1l.5-8.4Z" fill="url(#g-bolt)" stroke="#0f172a" strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M12.4 5.2L8.2 11.4h3.5l-.4 5.2" stroke="#ffffff" strokeWidth="1.1" strokeLinecap="round" opacity="0.9" />
        </svg>
      );
    case 'fire':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="g-fire" cx="50%" cy="68%" r="60%">
              <stop offset="0%" stopColor="#fef9c3" />
              <stop offset="45%" stopColor="#fb923c" />
              <stop offset="100%" stopColor="#b91c1c" />
            </radialGradient>
          </defs>
          <path d="M12.2 2c1.4 3 5.2 5.2 5.2 9.8 0 4-2.6 7-5.9 7s-5.7-2.8-5.7-6.5c0-2.2 1.2-4.2 2.6-5.5.1 1.5.9 2.4 1.7 2.7-.6-3 .9-5.7 2.1-7.5Z" fill="url(#g-fire)" stroke="#24110b" strokeWidth="1.1" strokeLinejoin="round" />
          <path d="M11.9 9.5c1.1 1.6 2.4 2.7 2.4 4.8 0 1.6-1.1 2.9-2.5 2.9s-2.4-1.2-2.4-2.8c0-1.6 1.3-3.1 2.5-4.9Z" fill="#fef08a" />
        </svg>
      );
    case 'ward':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="g-ward" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fef08a" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#d97706" stopOpacity="0.35" />
            </linearGradient>
          </defs>
          <path d="M12 2.2L4.2 5.8v5.6c0 4.8 3.3 8.6 7.8 10.2 4.5-1.6 7.8-5.4 7.8-10.2V5.8L12 2.2Z" fill="url(#g-ward)" stroke="#fef08a" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M12 6.2l4.4 2v3.3c0 2.8-1.9 5.1-4.4 6.1-2.5-1-4.4-3.3-4.4-6.1V8.2l4.4-2Z" stroke="#fffbeb" strokeWidth="1.1" />
        </svg>
      );
    case 'stone':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M5.2 19L3.4 11 9.2 4.2l8.2 1.6 3.3 7.1-4 6.8-11.5-.7Z" fill="#c2a67d" stroke="#241e18" strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M9.2 4.2l2.6 7.6 8.9 1.1M11.8 11.8l-6.6 7.2M11.8 11.8l4.9 7.9" stroke="#f5ebd6" strokeWidth="1.1" opacity="0.88" />
        </svg>
      );
    case 'cleave':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M3.2 20C9 15.2 14.2 10 20.4 3.4" stroke="#ffffff" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M3 19.2C8.4 14.2 13.8 8.8 19.8 2.8" stroke="#ef4444" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M8.5 21c4-3.6 8.2-7.8 12.2-12.8" stroke="#f87171" strokeWidth="1.4" strokeLinecap="round" opacity="0.85" />
        </svg>
      );
    case 'frost':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M12 2v20M3.5 7l17 10M20.5 7l-17 10" stroke="#e0f2fe" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M12 5l2.2 2.2M12 5L9.8 7.2M12 19l2.2-2.2M12 19l-2.2-2.2" stroke="#67e8f9" strokeWidth="1.3" strokeLinecap="round" />
          <circle cx="12" cy="12" r="2.8" fill="#22d3ee" stroke="#ffffff" strokeWidth="1" />
        </svg>
      );
    case 'wind':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M3 8.8h11.2c2 0 3.3-1.1 3.3-2.7 0-1.4-1.2-2.5-2.7-2.5-1.3 0-2.4.8-2.6 2" stroke="#6ee7b7" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M2.6 13.2h14.8c2 0 3.3 1.1 3.3 2.7 0 1.4-1.2 2.5-2.7 2.5-1.3 0-2.3-.7-2.6-1.9" stroke="#ecfdf5" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M4.8 17.6h7.6" stroke="#34d399" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'singularity':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <ellipse cx="12" cy="12" rx="9.8" ry="3.8" transform="rotate(-22 12 12)" stroke="#e9d5ff" strokeWidth="1.7" />
          <circle cx="12" cy="12" r="4.9" fill="#05020a" stroke="#c084fc" strokeWidth="1.6" />
          <circle cx="10.8" cy="10.6" r="1.2" fill="#f5d0fe" opacity="0.65" />
        </svg>
      );
    case 'rewind':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M4.6 11.8A7.6 7.6 0 1 1 7.2 17.8" stroke="#fcd34d" strokeWidth="1.9" strokeLinecap="round" />
          <path d="M4.2 7.2v4.8h4.8" stroke="#fef9c3" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M12 8.2v4l2.8 1.6" stroke="#fde68a" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );

    // ===== HIGH-DETAIL ANIME POWER ICONS =====
    case 'hollow_purple':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="g-purple" cx="50%" cy="50%" r="55%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="35%" stopColor="#d8b4fe" />
              <stop offset="68%" stopColor="#9333ea" />
              <stop offset="100%" stopColor="#3b0764" />
            </radialGradient>
          </defs>
          <circle cx="8" cy="12" r="5" fill="#3b82f6" fillOpacity="0.65" />
          <circle cx="16" cy="12" r="5" fill="#ef4444" fillOpacity="0.65" />
          <ellipse cx="12" cy="12" rx="10.2" ry="4.2" transform="rotate(-32 12 12)" stroke="#38bdf8" strokeWidth="1.15" />
          <ellipse cx="12" cy="12" rx="10.2" ry="4.2" transform="rotate(32 12 12)" stroke="#fb7185" strokeWidth="1.15" />
          <circle cx="12" cy="12" r="5.6" fill="url(#g-purple)" stroke="#faf5ff" strokeWidth="1.1" />
        </svg>
      );
    case 'malevolent_shrine':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          {/* Blood sky backdrop & horned pagoda silhouette matching Sukuna's shrine */}
          <path d="M4 7.5c2.2 1.2 13.8 1.2 16 0L18.5 5c-2.2.8-10.8.8-13 0L4 7.5Z" fill="#dc2626" stroke="#180509" strokeWidth="0.9" />
          <path d="M5.5 11.2c2.2 1 10.8 1 13 0l-1-2.2h-11l-1 2.2Z" fill="#991b1b" />
          <path d="M7.5 11.2v8.8M16.5 11.2v8.8" stroke="#ef4444" strokeWidth="2.1" strokeLinecap="round" />
          {/* Curved demonic horns */}
          <path d="M6.8 5.2L4.2 2.4M17.2 5.2l2.6-2.8" stroke="#fde68a" strokeWidth="1.4" strokeLinecap="round" />
          {/* Glowing cyan sanctuary core inside dark skull mouth */}
          <rect x="9.5" y="13.2" width="5" height="6.8" rx="1.8" fill="#09040a" stroke="#e5e7eb" strokeWidth="0.9" />
          <circle cx="12" cy="16.2" r="1.4" fill="#22d3ee" />
          <path d="M3 19.6h18" stroke="#f87171" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      );
    case 'unlimited_void':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="g-void" cx="50%" cy="50%" r="52%">
              <stop offset="0%" stopColor="#000000" />
              <stop offset="46%" stopColor="#000000" />
              <stop offset="60%" stopColor="#fef9c3" />
              <stop offset="76%" stopColor="#60a5fa" />
              <stop offset="100%" stopColor="#0f172a" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="12" cy="12" r="10.2" fill="url(#g-void)" />
          {/* Blazing horizontal Milky Way streak across the black hole eye */}
          <path d="M1.8 12.2c4.2-1.4 16.2-1.4 20.4 0" stroke="#ffffff" strokeWidth="2.1" strokeLinecap="round" opacity="0.92" />
          <circle cx="12" cy="12" r="4.2" fill="#000000" stroke="#e0f2fe" strokeWidth="0.9" />
          <circle cx="6.2" cy="8.2" r="0.9" fill="#ffffff" />
          <circle cx="18.2" cy="15.8" r="0.8" fill="#bae6fd" />
        </svg>
      );
    case 'bajrang_gun':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="g-haki" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fde047" />
              <stop offset="42%" stopColor="#dc2626" />
              <stop offset="100%" stopColor="#1e1318" />
            </linearGradient>
          </defs>
          <path d="M5.5 7.5a3 3 0 0 1 3-3h7a3 3 0 0 1 3 3v7a3.2 3.2 0 0 1-3.2 3.2H8.7a3.2 3.2 0 0 1-3.2-3.2v-7Z" fill="url(#g-haki)" stroke="#fde047" strokeWidth="1.2" />
          <path d="M8.8 5v6M12 5v6M15.2 5v6" stroke="#1e1318" strokeWidth="1.3" strokeLinecap="round" />
          {/* Gear 5 conqueror lightning sparks */}
          <path d="M3 15.5l2.8-2M21 15.5l-2.8-2M12 21.2l-1.5-2.6h3L12 21.2Z" stroke="#fef08a" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'jet_gatling':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M2.2 7.2h11M3.2 12h11.6M2.8 16.8h10" stroke="#fde68a" strokeWidth="1.5" strokeLinecap="round" opacity="0.9" />
          <circle cx="15.8" cy="7.2" r="2.9" fill="#fb7185" stroke="#fff1f2" strokeWidth="1.1" />
          <circle cx="18.2" cy="12" r="3.4" fill="#ef4444" stroke="#fef08a" strokeWidth="1.2" />
          <circle cx="15.2" cy="16.8" r="2.7" fill="#fb7185" stroke="#fff1f2" strokeWidth="1.1" />
        </svg>
      );
    case 'kamehameha':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="g-kame" x1="0" y1="0.5" x2="1" y2="0.5">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="45%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#0284c7" />
            </linearGradient>
          </defs>
          <path d="M7.5 7.5H22v9H7.5z" fill="url(#g-kame)" opacity="0.88" />
          <path d="M8 10.2h13.5M8 13.8h13.5" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="6.8" cy="12" r="4.8" fill="#38bdf8" stroke="#f0f9ff" strokeWidth="1.3" />
          <circle cx="6.8" cy="12" r="2.5" fill="#ffffff" />
        </svg>
      );
    case 'rasenshuriken':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M12 1.8l2.8 7.4 7.4 2.8-7.4 2.8L12 22.2l-2.8-7.4-7.4-2.8 7.4-2.8L12 1.8Z" fill="#2dd4bf" fillOpacity="0.82" stroke="#ecfeff" strokeWidth="1.2" strokeLinejoin="round" />
          <circle cx="12" cy="12" r="4" fill="#99f6e4" stroke="#0f766e" strokeWidth="1.1" />
          <circle cx="12" cy="12" r="2.1" fill="#ffffff" />
        </svg>
      );
    case 'getsuga_tenshou':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="g-getsuga" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="50%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#18121f" />
            </linearGradient>
          </defs>
          <path d="M16.2 2.4C9 4 5.2 8.4 5.2 12s3.8 8 11 9.6c-4.2-2.4-5.9-5.9-5.9-9.6s1.7-7.2 5.9-9.6Z" fill="url(#g-getsuga)" stroke="#fef08a" strokeWidth="1.4" strokeLinejoin="round" />
          <path d="M14.2 5.2c-4.2 1.8-6 4.2-6 6.8s1.8 5 6 6.8" stroke="#09040c" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'amaterasu':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M12.2 2c2 3.3 5.4 5.6 5.4 10.2 0 4.3-2.7 7.4-5.9 7.4S5.8 16.5 5.8 12.2c0-2.6 1.4-4.9 3-6.4.1 1.5.9 2.3 1.7 2.8-.7-3.2.8-5.5 1.7-6.6Z" fill="#090412" stroke="#c084fc" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M12 8.8c1 1.4 2.1 2.4 2.1 4.4 0 1.4-1 2.6-2.3 2.6s-2.2-1.2-2.2-2.6c0-1.4 1.2-2.8 2.4-4.4Z" fill="#7c3aed" stroke="#e9d5ff" strokeWidth="0.8" />
        </svg>
      );
  }
};

interface SpellMedallionProps {
  id: SpellId;
  size?: 'sm' | 'md' | 'lg';
  active?: boolean;
  muted?: boolean;
  slot?: number;
  cooldownFrac?: number;
  title?: string;
  onClick?: () => void;
}

export const SpellMedallion: React.FC<SpellMedallionProps> = ({
  id,
  size = 'md',
  active = false,
  muted = false,
  slot,
  cooldownFrac = 0,
  title,
  onClick,
}) => {
  const isAnime = ANIME_IDS.has(id);
  const dims =
    size === 'sm' ? 'w-9 h-9' : size === 'lg' ? 'w-13 h-13' : 'w-12 h-12';
  const glyphSize =
    size === 'sm' ? 'w-5 h-5' : size === 'lg' ? 'w-7 h-7' : 'w-6 h-6';

  const outerRing = active
    ? isAnime
      ? 'border-[#e9d5ff] shadow-[0_0_0_2px_rgba(192,132,252,0.72),0_0_18px_rgba(168,85,247,0.65)] scale-110'
      : 'border-[#fef08a] shadow-[0_0_0_2px_rgba(245,220,143,0.65),0_0_16px_rgba(251,191,36,0.5)] scale-110'
    : muted
      ? 'border-[#c8b282]/35 opacity-70'
      : isAnime
        ? 'border-[#c084fc]/65 hover:border-[#f3e8ff] shadow-[0_2px_10px_rgba(15,10,32,0.65)]'
        : 'border-[#c8b282]/70 hover:border-[#f2e3b3] shadow-[0_2px_10px_rgba(12,16,28,0.6)]';

  const bg = active
    ? isAnime
      ? 'radial-gradient(circle at 35% 30%, #4c1d95 0%, #1e1038 72%, #0c0618 100%)'
      : 'radial-gradient(circle at 35% 30%, #423564 0%, #1e1a36 72%, #0f0e20 100%)'
    : muted
      ? 'radial-gradient(circle, rgba(38,44,72,0.48), rgba(20,24,42,0.34))'
      : isAnime
        ? 'radial-gradient(circle at 35% 30%, #2d1b4e 0%, #140e28 80%)'
        : 'radial-gradient(circle at 35% 30%, #242b4c 0%, #121629 80%)';

  const content = (
    <span
      className={`relative inline-flex items-center justify-center rounded-full border-2 transition-all duration-150 ${dims} ${outerRing}`}
      style={{ background: bg }}
      title={title}
    >
      <span
        className={`absolute inset-[2px] rounded-full border pointer-events-none ${
          isAnime ? 'border-[#e9d5ff]/25' : 'border-[#f5dc8f]/22'
        }`}
      />
      <SpellGlyph id={id} className={glyphSize} />
      {cooldownFrac > 0.02 && (
        <span
          className="absolute inset-0 rounded-full"
          style={{
            background: `conic-gradient(rgba(10,12,22,0.78) ${cooldownFrac * 360}deg, transparent 0deg)`,
          }}
        />
      )}
      {typeof slot === 'number' && (
        <span
          className={`absolute -bottom-1.5 text-[10px] font-bold leading-none px-1.5 py-[1px] rounded bg-[#14172a] border tabular-nums ${
            isAnime
              ? 'text-[#e9d5ff] border-[#c084fc]/60'
              : 'text-[#fde68a] border-[#c8b282]/55'
          }`}
        >
          {slot}
        </span>
      )}
    </span>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={(e) => {
          e.currentTarget.blur();
          onClick();
        }}
        className="focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f2e3b3] rounded-full cursor-pointer"
        aria-label={title || id}
        tabIndex={-1}
      >
        {content}
      </button>
    );
  }

  return content;
};
