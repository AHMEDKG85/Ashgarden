import React from 'react';
import { SketchKind, SMALL_MAGIC_MAP, SmallMagicSpellId } from '../game/smallMagicSpells';

const MEDALLION_BG: Record<SmallMagicSpellId, string> = {
  fire: 'radial-gradient(circle at 50% 42%, #ff9838 0%, #9a3412 58%, #341108 100%)',
  frost: 'radial-gradient(circle at 50% 42%, #bae6fd 0%, #0369a1 58%, #0b2540 100%)',
  wind: 'radial-gradient(circle at 50% 42%, #ecfdf5 0%, #0f766e 56%, #0c262b 100%)',
  growth: 'radial-gradient(circle at 50% 42%, #86efac 0%, #2f6b2f 56%, #14261a 100%)',
  explosion: 'radial-gradient(circle at 50% 50%, #fef08a 0%, #dc2626 52%, #2c080a 100%)',
  singularity: 'radial-gradient(circle at 50% 50%, #1a0626 0%, #581c87 64%, #13041c 100%)',
  tornado: 'radial-gradient(circle at 50% 35%, #bae6fd 0%, #334155 58%, #0f172a 100%)',
  time: 'radial-gradient(circle at 50% 44%, #fef08a 0%, #854d0e 60%, #291a08 100%)',
  cleave: 'radial-gradient(circle at 50% 44%, #c084fc 0%, #3b0764 60%, #11031e 100%)',
  gather: 'radial-gradient(circle at 50% 50%, #fde047 0%, #422006 58%, #140b03 100%)',
  zenith: 'radial-gradient(circle at 50% 48%, #fff7ed 0%, #f59e0b 52%, #7c2d12 100%)',
  doom: 'radial-gradient(circle at 50% 50%, #1c0204 0%, #991b1b 60%, #120102 100%)',
  shrine: 'radial-gradient(circle at 50% 48%, #991b1b 0%, #2b0709 62%, #0c0203 100%)',
  gaze: 'radial-gradient(circle at 50% 50%, #fb923c 0%, #581c45 58%, #1a0917 100%)',
  zeus_spear: 'radial-gradient(circle at 50% 45%, #e0f2fe 0%, #0369a1 52%, #091e42 100%)',
  constellation: 'radial-gradient(circle at 50% 45%, #a78bfa 0%, #2e1065 58%, #0f0728 100%)',
  earth: 'radial-gradient(circle at 50% 42%, #d6b888 0%, #6b4724 58%, #26180d 100%)',
  vermilion: 'radial-gradient(circle at 50% 46%, #fde047 0%, #dc2626 52%, #290707 100%)',
  nadir: 'radial-gradient(circle at 50% 46%, #e0f2fe 0%, #1d4ed8 56%, #0b163d 100%)',
  blue: 'radial-gradient(circle at 50% 50%, #e0f2fe 0%, #2563eb 54%, #081c42 100%)',
  chains: 'radial-gradient(circle at 50% 48%, #fef08a 0%, #78350f 62%, #221004 100%)',
  red: 'radial-gradient(circle at 50% 50%, #fee2e2 0%, #dc2626 52%, #2d0507 100%)',
  purple: 'radial-gradient(circle at 50% 50%, #f5d0fe 0%, #7e22ce 50%, #1e0a3c 100%)',
  rift: 'radial-gradient(circle at 50% 50%, #ccfbf1 0%, #0f766e 56%, #042f2e 100%)',
};

export const SmallMagicGlyph: React.FC<{ id: SmallMagicSpellId }> = ({ id }) => {
  switch (id) {
    case 'fire':
      return (
        <svg viewBox="0 0 48 48" className="w-[74%] h-[74%]">
          <path
            d="M24 6C28 14 37 19 36 30C35 37 30 42 24 42C17 42 12 37 12 30C12 24 16 20 18 16C18 20 20 21 21 19C20 14 21 10 24 6Z"
            fill="#ffedd5"
          />
          <path
            d="M24 14C27 19 32 23 31 30C31 35 28 38 24 38C20 38 17 35 17 30C17 26 20 23 22 19C23 22 24 18 24 14Z"
            fill="#fb923c"
          />
          <ellipse cx="24" cy="33" rx="4.2" ry="4.8" fill="#fef08a" />
        </svg>
      );
    case 'frost':
      return (
        <svg viewBox="0 0 48 48" className="w-[74%] h-[74%]" stroke="#f0f9ff" strokeWidth="2.4" strokeLinecap="round" fill="none">
          <line x1="24" y1="7" x2="24" y2="41" />
          <line x1="7" y1="24" x2="41" y2="24" />
          <line x1="12" y1="12" x2="36" y2="36" />
          <line x1="36" y1="12" x2="12" y2="36" />
          <polyline points="20,12 24,16 28,12" />
          <polyline points="20,36 24,32 28,36" />
          <polyline points="12,20 16,24 12,28" />
          <polyline points="36,20 32,24 36,28" />
          <circle cx="24" cy="24" r="3.4" fill="#bae6fd" stroke="#fff" strokeWidth="1.6" />
        </svg>
      );
    case 'wind':
      return (
        <svg viewBox="0 0 48 48" className="w-[74%] h-[74%]" fill="none" strokeLinecap="round">
          <path d="M8 19H31C35 19 37 16 37 13C37 10 34 8 31 9" stroke="#ecfdf5" strokeWidth="3.2" />
          <path d="M6 26H36C40 26 42 29 41 32C40 35 37 36 34 34" stroke="#a7f3d0" strokeWidth="3" />
          <path d="M11 33H27C30 33 32 35 31 38C30 40 27 40 25 39" stroke="#ecfdf5" strokeWidth="2.4" />
        </svg>
      );
    case 'growth':
      return (
        <svg viewBox="0 0 48 48" className="w-[74%] h-[74%]">
          <path d="M24 39V22" stroke="#dcfce7" strokeWidth="3.4" strokeLinecap="round" />
          <path d="M24 27C16 27 11 21 12 13C20 13 24 18 24 27Z" fill="#4ade80" stroke="#ecfdf5" strokeWidth="1.5" />
          <path d="M24 23C32 23 37 18 36 10C28 10 24 15 24 23Z" fill="#86efac" stroke="#ecfdf5" strokeWidth="1.5" />
          <path d="M16 39H32" stroke="#bbf7d0" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
    case 'explosion':
      return (
        <svg viewBox="0 0 48 48" className="w-[76%] h-[76%]">
          <ellipse cx="24" cy="17" rx="13" ry="3.8" fill="none" stroke="#fde047" strokeWidth="2" />
          <ellipse cx="24" cy="24" rx="16" ry="4.4" fill="none" stroke="#fb923c" strokeWidth="1.8" />
          <rect x="20.5" y="7" width="7" height="32" rx="3.5" fill="#fef08a" />
          <circle cx="24" cy="34" r="8.5" fill="#fb923c" />
          <circle cx="24" cy="34" r="4.6" fill="#fff7ed" />
        </svg>
      );
    case 'singularity':
      return (
        <svg viewBox="0 0 48 48" className="w-[78%] h-[78%]">
          <ellipse cx="24" cy="24" rx="19" ry="7.5" transform="rotate(-18 24 24)" fill="none" stroke="#e879f9" strokeWidth="2.4" />
          <circle cx="24" cy="24" r="10.5" fill="#07020c" stroke="#c084fc" strokeWidth="2.2" />
          <ellipse cx="24" cy="24" rx="16" ry="4.2" transform="rotate(-18 24 24)" fill="none" stroke="#fef08a" strokeWidth="1.2" opacity="0.85" />
        </svg>
      );
    case 'tornado':
      return (
        <svg viewBox="0 0 48 48" className="w-[76%] h-[76%]" fill="none" strokeLinecap="round">
          <ellipse cx="24" cy="12" rx="14" ry="3.5" stroke="#e0f2fe" strokeWidth="2.6" />
          <path d="M12 18C18 21 30 21 35 18" stroke="#bae6fd" strokeWidth="2.6" />
          <path d="M16 24C21 27 28 27 32 24" stroke="#e2e8f0" strokeWidth="2.6" />
          <path d="M19 30C22 32 26 32 29 30" stroke="#cbd5e1" strokeWidth="2.4" />
          <path d="M21 36C23 38 25 38 27 36" stroke="#f8fafc" strokeWidth="2.2" />
          <circle cx="24" cy="40" r="1.4" fill="#f8fafc" />
        </svg>
      );
    case 'time':
      return (
        <svg viewBox="0 0 48 48" className="w-[72%] h-[72%]" fill="none">
          <path d="M14 9H34M14 39H34" stroke="#fef08a" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M17 10C17 19 24 23 24 24C24 25 17 29 17 38H31C31 29 24 25 24 24C24 23 31 19 31 10Z" fill="#fde68a" fillOpacity="0.24" stroke="#fef08a" strokeWidth="2.2" />
          <path d="M20 14H28L24 21Z" fill="#fbbf24" />
          <path d="M19 36H29L24 30Z" fill="#fef08a" />
          <line x1="24" y1="21" x2="24" y2="30" stroke="#fef08a" strokeWidth="1.5" />
        </svg>
      );
    case 'cleave':
      return (
        <svg viewBox="0 0 48 48" className="w-[76%] h-[76%]">
          <path d="M9 39C17 25 27 16 39 8C31 22 22 31 9 39Z" fill="#ffffff" />
          <path d="M11 37C19 26 28 18 37 11" stroke="#d8b4fe" strokeWidth="4.2" strokeLinecap="round" fill="none" opacity="0.6" />
          <path d="M13 35L35 13" stroke="#e9d5ff" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'gather':
      return (
        <svg viewBox="0 0 48 48" className="w-[76%] h-[76%]">
          <circle cx="24" cy="24" r="11" fill="#1c1104" stroke="#fde047" strokeWidth="2.6" />
          <g stroke="#fef08a" strokeWidth="2" strokeLinecap="round">
            <line x1="24" y1="5" x2="24" y2="11" />
            <line x1="24" y1="37" x2="24" y2="43" />
            <line x1="5" y1="24" x2="11" y2="24" />
            <line x1="37" y1="24" x2="43" y2="24" />
            <line x1="11" y1="11" x2="15" y2="15" />
            <line x1="33" y1="33" x2="37" y2="37" />
            <line x1="37" y1="11" x2="33" y2="15" />
            <line x1="15" y1="33" x2="11" y2="37" />
          </g>
        </svg>
      );
    case 'zenith':
      return (
        <svg viewBox="0 0 48 48" className="w-[78%] h-[78%]">
          <g fill="#fef08a">
            {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
              <polygon
                key={deg}
                points="24,4 26.8,14 21.2,14"
                transform={`rotate(${deg} 24 24)`}
              />
            ))}
          </g>
          <circle cx="24" cy="24" r="9.5" fill="#fff7ed" stroke="#f59e0b" strokeWidth="2" />
        </svg>
      );
    case 'doom':
      return (
        <svg viewBox="0 0 48 48" className="w-[76%] h-[76%]">
          <circle cx="24" cy="24" r="14.5" fill="none" stroke="#ef4444" strokeWidth="2.8" strokeDasharray="5 2.5" />
          <circle cx="24" cy="24" r="11" fill="#090102" stroke="#fca5a5" strokeWidth="1.4" />
          <circle cx="24" cy="24" r="16" fill="none" stroke="#991b1b" strokeWidth="1.6" />
        </svg>
      );
    case 'shrine':
      return (
        <svg viewBox="0 0 48 48" className="w-[78%] h-[78%]" strokeLinecap="round">
          <path d="M8 14L40 22" stroke="#f87171" strokeWidth="2.4" />
          <path d="M6 25L42 18" stroke="#fecaca" strokeWidth="2" />
          <path d="M10 34L40 29" stroke="#ef4444" strokeWidth="2.6" />
          <path d="M15 9L32 39" stroke="#fca5a5" strokeWidth="1.8" />
          <path d="M35 11L16 37" stroke="#dc2626" strokeWidth="2.2" />
        </svg>
      );
    case 'gaze':
      return (
        <svg viewBox="0 0 48 48" className="w-[80%] h-[80%]">
          <path d="M6 21C10 15 17 15 21 21C17 26 10 26 6 21Z" fill="#fde047" stroke="#450a0a" strokeWidth="1.4" />
          <circle cx="13.5" cy="21" r="2.8" fill="#1c040a" />
          <path d="M27 21C31 15 38 15 42 21C38 26 31 26 27 21Z" fill="#fde047" stroke="#450a0a" strokeWidth="1.4" />
          <circle cx="34.5" cy="21" r="2.8" fill="#1c040a" />
          <path d="M15 31C19 28 29 28 33 31" stroke="#fda4af" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        </svg>
      );
    case 'zeus_spear':
      return (
        <svg viewBox="0 0 48 48" className="w-[76%] h-[76%]">
          <path d="M28 5L14 25H24L19 43L35 20H24.5L28 5Z" fill="#f0f9ff" stroke="#38bdf8" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M12 14L19 19M35 31L27 28" stroke="#7dd3fc" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'constellation':
      return (
        <svg viewBox="0 0 48 48" className="w-[76%] h-[76%]">
          <polyline points="10,31 19,16 28,23 36,11 38,32 23,36" fill="none" stroke="#c4b5fd" strokeWidth="1.6" />
          {[
            [10, 31],
            [19, 16],
            [28, 23],
            [36, 11],
            [38, 32],
            [23, 36],
          ].map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r={i % 2 === 0 ? 2.6 : 2} fill="#ffffff" />
          ))}
        </svg>
      );
    case 'earth':
      return (
        <svg viewBox="0 0 48 48" className="w-[76%] h-[76%]">
          <polygon points="8,36 16,14 24,24 31,10 40,36" fill="#d6b888" stroke="#451a03" strokeWidth="1.8" strokeLinejoin="round" />
          <polygon points="16,14 24,24 19,36 8,36" fill="#926334" />
          <polygon points="31,10 34,24 40,36 28,36" fill="#b48a57" />
        </svg>
      );
    case 'vermilion':
      return (
        <svg viewBox="0 0 48 48" className="w-[76%] h-[76%]">
          <path d="M38 10L16 32" stroke="#fca5a5" strokeWidth="6" strokeLinecap="round" opacity="0.55" />
          <path d="M39 9L17 31" stroke="#fef08a" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="15" cy="33" r="6" fill="#ef4444" stroke="#fef08a" strokeWidth="1.6" />
          <circle cx="31" cy="17" r="2.2" fill="#fff7ed" />
        </svg>
      );
    case 'nadir':
      return (
        <svg viewBox="0 0 48 48" className="w-[76%] h-[76%]">
          <polygon points="24,41 16,26 21,26 21,8 27,8 27,26 32,26" fill="#e0f2fe" stroke="#60a5fa" strokeWidth="1.4" />
          <ellipse cx="24" cy="36" rx="14" ry="4" fill="none" stroke="#93c5fd" strokeWidth="2" />
        </svg>
      );
    case 'blue':
      return (
        <svg viewBox="0 0 48 48" className="w-[78%] h-[78%]">
          <path
            d="M24 9C33 9 39 16 39 24C39 33 32 39 23 39C14 39 9 32 9 24C9 17 15 12 22 12C29 12 34 17 34 24"
            fill="none"
            stroke="#93c5fd"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <path
            d="M14 25C14 19 19 15 24 15C30 15 34 20 33 25C32 30 28 33 23 33"
            fill="none"
            stroke="#e0f2fe"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle cx="24" cy="24" r="6.2" fill="#ffffff" />
          <circle cx="24" cy="24" r="9" fill="#38bdf8" fillOpacity="0.32" />
        </svg>
      );
    case 'chains':
      return (
        <svg viewBox="0 0 48 48" className="w-[76%] h-[76%]" fill="none" stroke="#fef08a" strokeWidth="3">
          <rect x="10" y="10" width="12" height="19" rx="6" transform="rotate(-45 16 19.5)" />
          <rect x="26" y="19" width="12" height="19" rx="6" transform="rotate(-45 32 28.5)" />
          <line x1="16" y1="32" x2="32" y2="16" stroke="#fde047" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'red':
      return (
        <svg viewBox="0 0 48 48" className="w-[78%] h-[78%]">
          <g stroke="#fee2e2" strokeWidth="2.2" strokeLinecap="round">
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <line key={deg} x1="24" y1="7" x2="24" y2="15" transform={`rotate(${deg} 24 24)`} />
            ))}
          </g>
          <circle cx="24" cy="24" r="8.2" fill="#fff1f2" stroke="#fca5a5" strokeWidth="2" />
        </svg>
      );
    case 'purple':
      return (
        <svg viewBox="0 0 48 48" className="w-[78%] h-[78%]">
          <path d="M9 24C12 13 22 8 33 13" stroke="#ef4444" strokeWidth="3.2" fill="none" strokeLinecap="round" />
          <path d="M39 24C36 35 26 40 15 35" stroke="#3b82f6" strokeWidth="3.2" fill="none" strokeLinecap="round" />
          <circle cx="24" cy="24" r="11" fill="none" stroke="#e879f9" strokeWidth="2.6" />
          <circle cx="24" cy="24" r="6.8" fill="#fdf4ff" />
          <path d="M12 14L20 21M36 34L28 27" stroke="#f0abfc" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'rift':
      return (
        <svg viewBox="0 0 48 48" className="w-[78%] h-[78%]">
          <polygon points="24,6 30,22 25,24 31,42 18,26 23,23 17,11" fill="#ecfeff" stroke="#2dd4bf" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M14 21L21 24M35 28L27 25" stroke="#5eead4" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
  }
};

interface SmallMagicMedallionProps {
  id: SmallMagicSpellId;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  active?: boolean;
  ribbonSlot?: number;
  cooldownFrac?: number;
  showIvy?: boolean;
  showStar?: boolean;
  title?: string;
  onClick?: () => void;
}

export const SmallMagicMedallion: React.FC<SmallMagicMedallionProps> = ({
  id,
  size = 'md',
  active = false,
  ribbonSlot,
  cooldownFrac = 0,
  showIvy = false,
  showStar = false,
  title,
  onClick,
}) => {
  const def = SMALL_MAGIC_MAP[id];
  const dims =
    size === 'xs'
      ? 'w-9 h-9'
      : size === 'sm'
        ? 'w-12 h-12'
        : size === 'lg'
          ? 'w-16 h-16'
          : 'w-13 h-13 sm:w-14 sm:h-14';

  const inner = (
    <div className="relative flex flex-col items-center justify-center">
      {/* Tiny emerald ivy leaf accents hugging the antique gold medallion rim */}
      {showIvy && (
        <svg
          viewBox="0 0 64 64"
          className="absolute -inset-2 w-[calc(100%+16px)] h-[calc(100%+16px)] pointer-events-none"
        >
          <path d="M8 22C3 19 4 13 9 13C11 16 10 20 8 22Z" fill="#4f7a38" stroke="#2c491d" strokeWidth="0.9" />
          <path d="M56 21C61 18 60 12 55 12C53 15 54 19 56 21Z" fill="#58873f" stroke="#2c491d" strokeWidth="0.9" />
          <path d="M12 49C7 51 5 45 9 42C12 43 13 46 12 49Z" fill="#497033" stroke="#2c491d" strokeWidth="0.9" />
          <path d="M52 49C57 51 59 45 55 42C52 43 51 46 52 49Z" fill="#58873f" stroke="#2c491d" strokeWidth="0.9" />
          <circle cx="15" cy="10" r="1.4" fill="#6b9e4b" />
          <circle cx="49" cy="54" r="1.3" fill="#6b9e4b" />
        </svg>
      )}

      {/* Gold-beveled jewel medallion */}
      <div
        className={`relative rounded-full flex items-center justify-center overflow-hidden transition-transform duration-150 ${dims}`}
        style={{
          background: MEDALLION_BG[id],
          border: `${active ? 3 : 2.5}px solid ${active ? '#fff3c4' : '#b89448'}`,
          boxShadow: active
            ? `0 0 18px ${def.glowColor}, inset 0 0 0 1.5px #5c4314, 0 4px 12px rgba(0,0,0,0.45)`
            : 'inset 0 0 0 1.5px #4e3812, inset 0 2px 6px rgba(255,255,255,0.22), 0 3px 8px rgba(0,0,0,0.42)',
          transform: active ? 'scale(1.09)' : 'none',
        }}
      >
        <SmallMagicGlyph id={id} />
        {cooldownFrac > 0.01 && (
          <div
            className="absolute inset-x-0 bottom-0 bg-[#0f1324]/65 pointer-events-none"
            style={{ height: `${Math.min(100, Math.round(cooldownFrac * 100))}%` }}
          />
        )}
      </div>

      {/* Tiny red hand-drawn star for featured spell */}
      {showStar && (
        <svg viewBox="0 0 24 24" className="absolute -top-1 -right-2 w-4 h-4 pointer-events-none" fill="none" stroke="#991b1b" strokeWidth="1.8">
          <path d="M12 2L14.8 9L22 9.5L16.4 14L18.2 21L12 17L5.8 21L7.6 14L2 9.5L9.2 9Z" />
        </svg>
      )}

      {/* Equipped ribbon number badge (1..9) */}
      {ribbonSlot !== undefined && (
        <span
          className="absolute -bottom-2 min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center text-[10px] font-bold tabular-nums border"
          style={{
            backgroundColor: '#111626',
            color: '#f8e7b5',
            borderColor: active ? '#fef08a' : '#c59d45',
            boxShadow: '0 2px 4px rgba(0,0,0,0.55)',
          }}
        >
          {ribbonSlot}
        </span>
      )}
    </div>
  );

  if (!onClick) return <div title={title}>{inner}</div>;
  return (
    <button
      type="button"
      tabIndex={-1}
      onClick={(e) => {
        e.currentTarget.blur();
        onClick();
      }}
      title={title}
      className="cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#fef08a] rounded-full"
    >
      {inner}
    </button>
  );
};

/** Hand-drawn monochrome ink sketch illustration for the right page of the parchment Spellbook */
export const SmallMagicSketch: React.FC<{ kind: SketchKind }> = ({ kind }) => {
  const stroke = '#3f3529';
  if (kind === 'vortex' || kind === 'tornado' || kind === 'singularity' || kind === 'wind') {
    return (
      <svg viewBox="0 0 280 200" className="w-full h-auto" fill="none" stroke={stroke} strokeLinecap="round" strokeLinejoin="round">
        {/* swirling vortex ribbons pulling stones, a tree, and a Dutch gable house */}
        <path d="M135 168C95 164 60 132 68 88C76 42 128 24 168 48C202 68 206 118 168 138C136 154 98 134 102 98C105 70 136 58 158 76C174 88 168 112 148 116C132 119 124 104 134 94" strokeWidth="1.4" opacity="0.85" />
        <path d="M84 62C116 32 168 28 198 62C222 89 216 128 188 148" strokeWidth="1" strokeDasharray="3 3" opacity="0.6" />
        <path d="M58 112C54 74 82 38 122 28" strokeWidth="0.9" opacity="0.55" />
        {/* crater pit on ground */}
        <ellipse cx="132" cy="176" rx="52" ry="12" fill="#b7a483" fillOpacity="0.45" strokeWidth="1.3" />
        <path d="M22 174H80M184 174H260" strokeWidth="1.2" opacity="0.7" />
        {/* tiny hooded wizard watching from the left */}
        <path d="M40 174L44 148L50 148L54 174" strokeWidth="1.4" />
        <path d="M41 148L47 135L53 148Z" fill="#3f3529" fillOpacity="0.22" strokeWidth="1.2" />
        <line x1="57" y1="174" x2="60" y2="142" strokeWidth="1.4" />
        <circle cx="60" cy="140" r="2.2" fill="#3f3529" fillOpacity="0.3" />
        {/* uprooted tree spinning above */}
        <g transform="translate(118 28) rotate(32)">
          <line x1="0" y1="18" x2="0" y2="38" strokeWidth="2.1" />
          <path d="M-2 38L-8 45M0 38L3 46M2 38L9 43" strokeWidth="1.1" />
          <circle cx="-4" cy="10" r="8" fill="#8b7d64" fillOpacity="0.25" strokeWidth="1.2" />
          <circle cx="6" cy="12" r="7" fill="#8b7d64" fillOpacity="0.22" strokeWidth="1.2" />
          <circle cx="1" cy="4" r="7.5" fill="#8b7d64" fillOpacity="0.2" strokeWidth="1.2" />
        </g>
        {/* tilted cottage sucked toward the vortex */}
        <g transform="translate(192 108) rotate(-20)">
          <rect x="0" y="14" width="38" height="26" fill="#d9ccb0" fillOpacity="0.75" strokeWidth="1.4" />
          <polygon points="-4,14 19,-4 42,14" fill="#9c8a6c" fillOpacity="0.45" strokeWidth="1.4" />
          <rect x="8" y="22" width="8" height="10" strokeWidth="1" />
          <rect x="22" y="22" width="8" height="8" strokeWidth="1" />
        </g>
        {/* flying masonry stones */}
        <polygon points="82,126 94,122 98,132 86,136" fill="#a8987d" fillOpacity="0.45" strokeWidth="1.1" />
        <polygon points="168,148 182,145 186,155 171,158" fill="#a8987d" fillOpacity="0.45" strokeWidth="1.1" />
        <polygon points="94,158 106,154 110,164 96,166" fill="#a8987d" fillOpacity="0.4" strokeWidth="1" />
        <polygon points="172,56 184,52 186,62 174,64" fill="#a8987d" fillOpacity="0.4" strokeWidth="1" />
      </svg>
    );
  }
  if (kind === 'gaze') {
    return (
      <svg viewBox="0 0 280 180" className="w-full h-auto" fill="none" stroke={stroke} strokeLinecap="round">
        <path d="M40 58C72 30 108 30 132 58C108 82 72 82 40 58Z" fill="#c9b492" fillOpacity="0.35" strokeWidth="1.8" />
        <circle cx="86" cy="58" r="11" fill="#3f3529" fillOpacity="0.7" />
        <path d="M148 58C172 30 208 30 240 58C208 82 172 82 148 58Z" fill="#c9b492" fillOpacity="0.35" strokeWidth="1.8" />
        <circle cx="194" cy="58" r="11" fill="#3f3529" fillOpacity="0.7" />
        <line x1="86" y1="74" x2="128" y2="152" strokeWidth="1.6" strokeDasharray="5 3" />
        <line x1="194" y1="74" x2="152" y2="152" strokeWidth="1.6" strokeDasharray="5 3" />
        <ellipse cx="140" cy="154" rx="52" ry="12" strokeWidth="1.4" />
        <ellipse cx="140" cy="154" rx="28" ry="6" strokeWidth="1.1" />
      </svg>
    );
  }
  if (kind === 'doom' || kind === 'gather') {
    return (
      <svg viewBox="0 0 280 180" className="w-full h-auto" fill="none" stroke={stroke} strokeLinecap="round">
        {[0, 20, 40, 60, 80, 100, 120, 140, 160, 180, 200, 220, 240, 260, 280, 300, 320, 340].map((d) => (
          <line key={d} x1="140" y1="18" x2="140" y2="38" strokeWidth="1.3" transform={`rotate(${d} 140 86)`} />
        ))}
        <circle cx="140" cy="86" r="38" fill="#2c2319" fillOpacity="0.75" strokeWidth="2" />
        <circle cx="140" cy="86" r="46" strokeWidth="1.2" strokeDasharray="6 3" />
        <path d="M24 162H256" strokeWidth="1.4" />
        <polygon points="108,162 116,138 134,138 142,162" strokeWidth="1.2" fill="#b7a483" fillOpacity="0.35" />
        <polygon points="148,162 154,144 172,144 178,162" strokeWidth="1.2" fill="#b7a483" fillOpacity="0.35" />
      </svg>
    );
  }
  if (kind === 'zeus' || kind === 'rift' || kind === 'purple') {
    return (
      <svg viewBox="0 0 280 180" className="w-full h-auto" fill="none" stroke={stroke} strokeLinecap="round" strokeLinejoin="round">
        <path d="M36 42C68 18 112 18 142 36C174 16 220 22 246 44" strokeWidth="1.5" />
        <ellipse cx="140" cy="54" rx="58" ry="12" strokeWidth="1.3" />
        <polygon points="146,24 114,98 140,98 122,160 174,80 144,80" fill="#3f3529" fillOpacity="0.18" strokeWidth="1.8" />
        <path d="M124 98L84 126M156 80L198 112" strokeWidth="1.2" />
        <ellipse cx="132" cy="160" rx="64" ry="11" strokeWidth="1.3" />
        <path d="M88 156L96 146M164 156L176 148M112 168L122 158" strokeWidth="1.1" />
      </svg>
    );
  }
  if (kind === 'shrine' || kind === 'cleave') {
    return (
      <svg viewBox="0 0 280 180" className="w-full h-auto" fill="none" stroke={stroke} strokeLinecap="round">
        <path d="M44 148C44 68 92 26 140 26C188 26 236 68 236 148" strokeWidth="1.6" strokeDasharray="4 3" />
        <line x1="28" y1="62" x2="252" y2="112" strokeWidth="1.8" />
        <line x1="48" y1="128" x2="232" y2="48" strokeWidth="1.5" />
        <line x1="78" y1="36" x2="196" y2="152" strokeWidth="1.4" />
        <line x1="204" y1="38" x2="92" y2="152" strokeWidth="1.4" />
        <polygon points="108,148 122,118 158,118 172,148" fill="#8b7d64" fillOpacity="0.3" strokeWidth="1.4" />
        <path d="M98 118Q140 94 182 118" strokeWidth="2" />
        <path d="M24 148H256" strokeWidth="1.4" />
      </svg>
    );
  }
  if (kind === 'explosion' || kind === 'zenith' || kind === 'nadir' || kind === 'vermilion') {
    return (
      <svg viewBox="0 0 280 180" className="w-full h-auto" fill="none" stroke={stroke} strokeLinecap="round">
        <ellipse cx="140" cy="36" rx="46" ry="9" strokeWidth="1.3" />
        <ellipse cx="140" cy="56" rx="64" ry="12" strokeWidth="1.2" />
        <path d="M126 156L130 92C96 92 84 68 108 54C122 46 158 46 172 54C196 68 184 92 150 92L154 156" fill="#a8987d" fillOpacity="0.32" strokeWidth="1.6" />
        <ellipse cx="140" cy="156" rx="82" ry="14" strokeWidth="1.3" />
        <path d="M52 146L70 128M228 146L210 128M140 16L140 26" strokeWidth="1.2" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 280 180" className="w-full h-auto" fill="none" stroke={stroke} strokeLinecap="round">
      <circle cx="140" cy="86" r="56" strokeWidth="1.3" strokeDasharray="6 4" />
      <circle cx="140" cy="86" r="38" strokeWidth="1.5" />
      <polygon points="140,34 176,118 104,118" fill="#c9b492" fillOpacity="0.24" strokeWidth="1.4" />
      <polygon points="140,138 176,54 104,54" fill="none" strokeWidth="1.2" />
      <path d="M32 158H248" strokeWidth="1.2" opacity="0.65" />
    </svg>
  );
};
