import React from 'react';
import { VisualModelType } from '../types/store';

interface HardwareVisualProps {
  type: VisualModelType;
  colorHex?: string;
  accentHex?: string;
  className?: string;
  darkSurface?: boolean;
}

function adjustShade(hex: string, amount: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return hex;
  const num = parseInt(clean, 16);
  const r = Math.min(255, Math.max(0, ((num >> 16) & 0xff) + amount));
  const g = Math.min(255, Math.max(0, ((num >> 8) & 0xff) + amount));
  const b = Math.min(255, Math.max(0, (num & 0xff) + amount));
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

export const HardwareVisual: React.FC<HardwareVisualProps> = ({
  type,
  colorHex = '#1F1F23',
  accentHex = '#52525B',
  className = 'w-full h-full',
  darkSurface = false,
}) => {
  const lightTone = adjustShade(colorHex, 34);
  const deepTone = adjustShade(colorHex, -32);
  const shadowColor = darkSurface ? 'rgba(0,0,0,0.55)' : 'rgba(24,24,27,0.14)';
  const isLightBody =
    colorHex.toLowerCase() === '#f4f4f5' ||
    colorHex.toLowerCase() === '#e4e4e7' ||
    colorHex.toLowerCase() === '#e7e5e4' ||
    colorHex.toLowerCase() === '#d4d4d8';
  const rimStroke = isLightBody ? '#A1A1AA' : 'rgba(255,255,255,0.22)';

  switch (type) {
    case 'headset-over-ear':
    case 'headset-studio': {
      const isStudio = type === 'headset-studio';
      return (
        <svg viewBox="0 0 320 240" className={className} role="img" aria-label="Wireless headset studio illustration">
          <defs>
            <linearGradient id={`hb-${type}-${colorHex}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={lightTone} />
              <stop offset="55%" stopColor={colorHex} />
              <stop offset="100%" stopColor={deepTone} />
            </linearGradient>
            <radialGradient id={`cup-${type}-${colorHex}`} cx="38%" cy="32%" r="70%">
              <stop offset="0%" stopColor={lightTone} />
              <stop offset="65%" stopColor={colorHex} />
              <stop offset="100%" stopColor={deepTone} />
            </radialGradient>
            <radialGradient id={`shadow-${type}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={shadowColor} />
              <stop offset="100%" stopColor="rgba(0,0,0,0)" />
            </radialGradient>
          </defs>
          <ellipse cx="160" cy="212" rx="82" ry="12" fill={`url(#shadow-${type})`} />
          {/* Outer headband arch */}
          <path
            d="M84 126 C84 52, 236 52, 236 126"
            fill="none"
            stroke={`url(#hb-${type}-${colorHex})`}
            strokeWidth={isStudio ? '20' : '18'}
            strokeLinecap="round"
          />
          {/* Inner cushion lining */}
          <path
            d="M92 118 C92 60, 228 60, 228 118"
            fill="none"
            stroke={isStudio ? '#E4E4E7' : deepTone}
            strokeWidth="7"
            strokeLinecap="round"
            opacity="0.85"
          />
          {/* Metallic slider yokes */}
          <rect x="78" y="112" width="12" height="32" rx="4" fill={accentHex} />
          <rect x="230" y="112" width="12" height="32" rx="4" fill={accentHex} />
          {/* Ear cushions (inner) */}
          <ellipse cx="103" cy="154" rx="26" ry="38" transform="rotate(-8 103 154)" fill="#27272A" />
          <ellipse cx="217" cy="154" rx="26" ry="38" transform="rotate(8 217 154)" fill="#27272A" />
          <ellipse cx="105" cy="154" rx="18" ry="28" transform="rotate(-8 105 154)" fill="#18181B" />
          <ellipse cx="215" cy="154" rx="18" ry="28" transform="rotate(8 215 154)" fill="#18181B" />
          {/* Outer Ear Cups */}
          <ellipse
            cx="89"
            cy="154"
            rx="27"
            ry="38"
            transform="rotate(-8 89 154)"
            fill={`url(#cup-${type}-${colorHex})`}
            stroke={rimStroke}
            strokeWidth="1.5"
          />
          <ellipse
            cx="231"
            cy="154"
            rx="27"
            ry="38"
            transform="rotate(8 231 154)"
            fill={`url(#cup-${type}-${colorHex})`}
            stroke={rimStroke}
            strokeWidth="1.5"
          />
          {/* Acoustic emblem ring */}
          <circle cx="88" cy="154" r="14" fill="none" stroke={isLightBody ? '#71717A' : 'rgba(255,255,255,0.4)'} strokeWidth="1.8" />
          <circle cx="232" cy="154" r="14" fill="none" stroke={isLightBody ? '#71717A' : 'rgba(255,255,255,0.4)'} strokeWidth="1.8" />
          <circle cx="88" cy="154" r="4" fill={isLightBody ? '#52525B' : 'rgba(255,255,255,0.75)'} />
          <circle cx="232" cy="154" r="4" fill={isLightBody ? '#52525B' : 'rgba(255,255,255,0.75)'} />
        </svg>
      );
    }

    case 'camera-mirrorless':
    case 'camera-compact': {
      const isCompact = type === 'camera-compact';
      return (
        <svg viewBox="0 0 320 240" className={className} role="img" aria-label="Camera optics studio illustration">
          <defs>
            <linearGradient id={`camBody-${type}-${colorHex}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={lightTone} />
              <stop offset="100%" stopColor={deepTone} />
            </linearGradient>
            <radialGradient id={`lensGlass-${type}`} cx="38%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.45" />
              <stop offset="45%" stopColor="#1E293B" />
              <stop offset="80%" stopColor="#09090B" />
              <stop offset="100%" stopColor="#312E81" stopOpacity="0.7" />
            </radialGradient>
            <radialGradient id={`camShadow-${type}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={shadowColor} />
              <stop offset="100%" stopColor="rgba(0,0,0,0)" />
            </radialGradient>
          </defs>
          <ellipse cx="160" cy="204" rx="100" ry="12" fill={`url(#camShadow-${type})`} />
          {/* Top dial deck / EVF hump */}
          {!isCompact ? (
            <path d="M114 70 L132 48 L188 48 L206 70 Z" fill={colorHex} stroke={rimStroke} strokeWidth="1.2" />
          ) : (
            <rect x="64" y="64" width="192" height="24" rx="6" fill={lightTone} stroke={rimStroke} strokeWidth="1" />
          )}
          {/* Dials */}
          <rect x="80" y="60" width="24" height="10" rx="2" fill={accentHex} />
          <rect x="216" y="58" width="22" height="12" rx="2" fill={accentHex} />
          <circle cx="242" cy="64" r="6" fill="#E4E4E7" />
          {/* Main camera chassis */}
          <rect
            x="56"
            y="70"
            width="208"
            height="118"
            rx="14"
            fill={`url(#camBody-${type}-${colorHex})`}
            stroke={rimStroke}
            strokeWidth="1.5"
          />
          {/* Textured grip */}
          <rect x="60" y="76" width="40" height="106" rx="10" fill={deepTone} opacity="0.9" />
          {/* Rangefinder optical window on compact */}
          {isCompact && (
            <rect x="76" y="84" width="28" height="18" rx="4" fill="#0F172A" stroke="#71717A" strokeWidth="1.5" />
          )}
          {/* Lens barrel outer */}
          <circle cx="166" cy="130" r="56" fill="#27272A" stroke="#52525B" strokeWidth="2.5" />
          <circle cx="166" cy="130" r="48" fill="#18181B" stroke={accentHex} strokeWidth="1.5" />
          <circle cx="166" cy="130" r="39" fill="#09090B" stroke="#3F3F46" strokeWidth="1.5" />
          {/* Multi-coated glass element */}
          <circle cx="166" cy="130" r="31" fill={`url(#lensGlass-${type})`} />
          {/* Specular optical flare */}
          <ellipse cx="154" cy="118" rx="9" ry="5" transform="rotate(-32 154 118)" fill="rgba(255,255,255,0.42)" />
          <circle cx="177" cy="141" r="3.5" fill="rgba(56,189,248,0.45)" />
          {/* Focus assist lamp */}
          <circle cx="110" cy="96" r="4" fill="#E4E4E7" opacity="0.7" />
        </svg>
      );
    }

    case 'laptop-ultrabook':
    case 'laptop-pro': {
      const isPro = type === 'laptop-pro';
      return (
        <svg viewBox="0 0 320 240" className={className} role="img" aria-label="Laptop workstation illustration">
          <defs>
            <linearGradient id={`screen-${type}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={isPro ? '#0F172A' : '#1E293B'} />
              <stop offset="50%" stopColor={isPro ? '#1E1B4B' : '#0F172A'} />
              <stop offset="100%" stopColor="#09090B" />
            </linearGradient>
            <linearGradient id={`deck-${type}-${colorHex}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor={deepTone} />
              <stop offset="50%" stopColor={lightTone} />
              <stop offset="100%" stopColor={deepTone} />
            </linearGradient>
          </defs>
          <ellipse cx="160" cy="202" rx="122" ry="10" fill={shadowColor} />
          {/* Display lid */}
          <rect
            x="58"
            y="42"
            width="204"
            height="128"
            rx="10"
            fill={colorHex}
            stroke={rimStroke}
            strokeWidth="1.5"
          />
          {/* Bezel & glowing panel */}
          <rect x="65" y="49" width="190" height="114" rx="6" fill={`url(#screen-${type})`} />
          {/* Subtle architectural wallpaper wave */}
          <path
            d="M65 135 Q125 92, 175 124 T255 104 L255 163 L65 163 Z"
            fill={isPro ? 'rgba(239,68,68,0.18)' : 'rgba(56,189,248,0.22)'}
          />
          <path
            d="M65 148 Q135 112, 195 138 T255 125 L255 163 L65 163 Z"
            fill="rgba(255,255,255,0.08)"
          />
          {/* Webcam dot */}
          <circle cx="160" cy="54" r="1.8" fill="#52525B" />
          {/* Hinge & base deck */}
          <path
            d="M42 170 L278 170 L292 188 C293 191, 290 194, 286 194 L34 194 C30 194, 27 191, 28 188 Z"
            fill={`url(#deck-${type}-${colorHex})`}
            stroke={rimStroke}
            strokeWidth="1"
          />
          {/* Keyboard recess */}
          <path d="M68 173 L252 173 L258 181 L62 181 Z" fill="#18181B" opacity="0.7" />
          {isPro && <circle cx="160" cy="177" r="2.2" fill="#EF4444" />}
          {/* Trackpad lip */}
          <rect x="140" y="186" width="40" height="4" rx="2" fill={deepTone} opacity="0.6" />
        </svg>
      );
    }

    case 'phone-flagship':
    case 'phone-minimal': {
      const isTransparent = type === 'phone-flagship';
      return (
        <svg viewBox="0 0 320 240" className={className} role="img" aria-label="Flagship smartphone illustration">
          <defs>
            <linearGradient id={`phoneGrad-${type}-${colorHex}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={lightTone} />
              <stop offset="100%" stopColor={deepTone} />
            </linearGradient>
          </defs>
          <ellipse cx="160" cy="216" rx="52" ry="9" fill={shadowColor} />
          {/* Rear device (angled left) */}
          <rect
            x="92"
            y="36"
            width="84"
            height="168"
            rx="16"
            fill={`url(#phoneGrad-${type}-${colorHex})`}
            stroke={rimStroke}
            strokeWidth="1.5"
          />
          {isTransparent ? (
            <>
              <circle cx="134" cy="116" r="24" fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="2" strokeDasharray="16 6" />
              <rect x="102" y="48" width="28" height="44" rx="10" fill="#18181B" stroke="rgba(255,255,255,0.25)" />
              <circle cx="116" cy="60" r="6" fill="#09090B" stroke="#52525B" strokeWidth="1.5" />
              <circle cx="116" cy="79" r="6" fill="#09090B" stroke="#52525B" strokeWidth="1.5" />
            </>
          ) : (
            <>
              <rect x="100" y="54" width="68" height="24" rx="12" fill="#27272A" stroke={rimStroke} />
              <circle cx="114" cy="66" r="6" fill="#09090B" stroke="#52525B" />
              <circle cx="132" cy="66" r="6" fill="#09090B" stroke="#52525B" />
              <circle cx="150" cy="66" r="4" fill="#3F3F46" />
            </>
          )}
          {/* Front screen device (offset right) */}
          <rect
            x="146"
            y="30"
            width="86"
            height="174"
            rx="17"
            fill="#18181B"
            stroke={accentHex}
            strokeWidth="2"
          />
          <rect x="151" y="35" width="76" height="164" rx="13" fill="#0F172A" />
          {/* Crisp UI minimal clock */}
          <text x="189" y="88" textAnchor="middle" fill="#F4F4F5" fontSize="22" fontWeight="600" fontFamily="Plus Jakarta Sans, sans-serif">
            09:41
          </text>
          <rect x="172" y="102" width="34" height="4" rx="2" fill="rgba(255,255,255,0.25)" />
          <path d="M151 154 Q188 128, 227 148 L227 186 Q227 199, 214 199 L164 199 Q151 199, 151 186 Z" fill="rgba(255,255,255,0.08)" />
          <circle cx="189" cy="43" r="2.2" fill="#3F3F46" />
        </svg>
      );
    }

    case 'watch-ultra':
      return (
        <svg viewBox="0 0 320 240" className={className} role="img" aria-label="Titanium smartwatch illustration">
          <ellipse cx="160" cy="214" rx="46" ry="9" fill={shadowColor} />
          {/* Woven loop straps */}
          <rect x="128" y="24" width="64" height="46" rx="8" fill={deepTone} />
          <rect x="128" y="170" width="64" height="46" rx="8" fill={deepTone} />
          <line x1="132" y1="38" x2="188" y2="38" stroke="rgba(255,255,255,0.12)" strokeWidth="2" />
          <line x1="132" y1="48" x2="188" y2="48" stroke="rgba(255,255,255,0.12)" strokeWidth="2" />
          <line x1="132" y1="186" x2="188" y2="186" stroke="rgba(255,255,255,0.12)" strokeWidth="2" />
          {/* Crown & action button */}
          <rect x="206" y="92" width="10" height="22" rx="3" fill={colorHex} stroke={rimStroke} />
          <rect x="104" y="102" width="8" height="24" rx="3" fill={accentHex} />
          {/* Titanium chassis */}
          <rect x="110" y="58" width="100" height="124" rx="24" fill={colorHex} stroke={rimStroke} strokeWidth="2" />
          <rect x="118" y="66" width="84" height="108" rx="18" fill="#09090B" />
          {/* Watch telemetry rings */}
          <circle cx="160" cy="120" r="32" fill="none" stroke="#27272A" strokeWidth="6" />
          <circle cx="160" cy="120" r="32" fill="none" stroke={accentHex} strokeWidth="6" strokeDasharray="145 201" strokeLinecap="round" />
          <text x="160" y="124" textAnchor="middle" fill="#FAFAFA" fontSize="16" fontWeight="700" fontFamily="JetBrains Mono, monospace">
            10:09
          </text>
          <text x="160" y="139" textAnchor="middle" fill={accentHex} fontSize="8" fontWeight="600" fontFamily="JetBrains Mono, monospace">
            420M
          </text>
        </svg>
      );

    case 'speaker-spatial':
      return (
        <svg viewBox="0 0 320 240" className={className} role="img" aria-label="Spatial speaker hub illustration">
          <defs>
            <linearGradient id={`spk-${colorHex}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor={deepTone} />
              <stop offset="45%" stopColor={lightTone} />
              <stop offset="100%" stopColor={deepTone} />
            </linearGradient>
          </defs>
          <ellipse cx="160" cy="204" rx="68" ry="11" fill={shadowColor} />
          {/* Hourglass acoustic enclosure */}
          <path
            d="M104 54 C104 42, 216 42, 216 54 L206 112 C204 122, 204 128, 206 138 L218 190 C218 200, 102 200, 102 190 L114 138 C116 128, 116 122, 114 112 Z"
            fill={`url(#spk-${colorHex})`}
            stroke={rimStroke}
            strokeWidth="1.5"
          />
          {/* Top recessed touch groove */}
          <ellipse cx="160" cy="54" rx="54" ry="12" fill={deepTone} stroke={rimStroke} strokeWidth="1" />
          <rect x="142" y="52" width="36" height="3" rx="1.5" fill={isLightBody ? '#71717A' : 'rgba(255,255,255,0.45)'} />
          {/* Acoustic grille micro-lines */}
          <line x1="122" y1="90" x2="198" y2="90" stroke={rimStroke} strokeWidth="0.8" opacity="0.5" />
          <line x1="120" y1="122" x2="200" y2="122" stroke={rimStroke} strokeWidth="0.8" opacity="0.5" />
          <line x1="118" y1="154" x2="202" y2="154" stroke={rimStroke} strokeWidth="0.8" opacity="0.5" />
        </svg>
      );

    case 'earbuds-pro':
      return (
        <svg viewBox="0 0 320 240" className={className} role="img" aria-label="Wireless ANC earbuds and charging case">
          <defs>
            <linearGradient id={`ebCase-${colorHex}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={lightTone} />
              <stop offset="65%" stopColor={colorHex} />
              <stop offset="100%" stopColor={deepTone} />
            </linearGradient>
          </defs>
          <ellipse cx="160" cy="204" rx="74" ry="10" fill={shadowColor} />
          {/* Open charging case lid */}
          <path
            d="M94 94 C94 56, 226 56, 226 94 L222 108 L98 108 Z"
            fill={deepTone}
            stroke={rimStroke}
            strokeWidth="1.4"
          />
          <ellipse cx="160" cy="96" rx="54" ry="12" fill={isLightBody ? '#E4E4E7' : '#27272A'} />
          {/* Left & Right Earbuds seated in case */}
          <g>
            {/* Left earbud stem */}
            <rect x="122" y="96" width="12" height="36" rx="6" fill={lightTone} stroke={rimStroke} strokeWidth="1.2" />
            <ellipse cx="122" cy="88" rx="18" ry="14" fill={lightTone} stroke={rimStroke} strokeWidth="1.2" />
            <ellipse cx="110" cy="88" rx="8" ry="10" fill={isLightBody ? '#D4D4D8' : '#3F3F46'} />
            <rect x="124" y="84" width="7" height="4" rx="2" fill="#18181B" />
            {/* Right earbud stem */}
            <rect x="186" y="96" width="12" height="36" rx="6" fill={lightTone} stroke={rimStroke} strokeWidth="1.2" />
            <ellipse cx="198" cy="88" rx="18" ry="14" fill={lightTone} stroke={rimStroke} strokeWidth="1.2" />
            <ellipse cx="210" cy="88" rx="8" ry="10" fill={isLightBody ? '#D4D4D8' : '#3F3F46'} />
            <rect x="189" y="84" width="7" height="4" rx="2" fill="#18181B" />
          </g>
          {/* Charging case lower body */}
          <rect
            x="90"
            y="104"
            width="140"
            height="92"
            rx="34"
            fill={`url(#ebCase-${colorHex})`}
            stroke={rimStroke}
            strokeWidth="1.5"
          />
          {/* Hinge seam & LED status dot */}
          <line x1="94" y1="112" x2="226" y2="112" stroke={isLightBody ? '#CBD5E1' : 'rgba(255,255,255,0.16)'} strokeWidth="1.5" />
          <circle cx="160" cy="144" r="3" fill={accentHex} />
        </svg>
      );

    case 'controller-pro':
      return (
        <svg viewBox="0 0 320 240" className={className} role="img" aria-label="Pro wireless gaming controller">
          <defs>
            <linearGradient id={`ctrlBody-${colorHex}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={lightTone} />
              <stop offset="60%" stopColor={colorHex} />
              <stop offset="100%" stopColor={deepTone} />
            </linearGradient>
          </defs>
          <ellipse cx="160" cy="206" rx="92" ry="10" fill={shadowColor} />
          {/* Shoulder triggers */}
          <rect x="74" y="54" width="38" height="18" rx="7" fill="#27272A" />
          <rect x="208" y="54" width="38" height="18" rx="7" fill="#27272A" />
          {/* Ergonomic controller grips & shell */}
          <path
            d="M84 66 L236 66 C256 66, 274 114, 278 166 C280 186, 260 198, 244 190 C228 182, 214 152, 202 146 L118 146 C106 152, 92 182, 76 190 C60 198, 40 186, 42 166 C46 114, 64 66, 84 66 Z"
            fill={`url(#ctrlBody-${colorHex})`}
            stroke={rimStroke}
            strokeWidth="1.6"
          />
          {/* Inner dark grip core */}
          <path
            d="M112 114 L208 114 C216 128, 218 146, 204 148 L116 148 C102 146, 104 128, 112 114 Z"
            fill="#18181B"
          />
          {/* Touchpad */}
          <rect x="122" y="68" width="76" height="40" rx="8" fill={isLightBody ? '#E4E4E7' : '#27272A'} stroke="#3F3F46" strokeWidth="1.2" />
          <line x1="126" y1="73" x2="126" y2="104" stroke="#65A30D" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="194" y1="73" x2="194" y2="104" stroke="#65A30D" strokeWidth="2.2" strokeLinecap="round" />
          {/* Analog thumbsticks */}
          <circle cx="128" cy="128" r="14" fill="#09090B" stroke="#3F3F46" strokeWidth="2" />
          <circle cx="128" cy="128" r="9" fill="#27272A" />
          <circle cx="192" cy="128" r="14" fill="#09090B" stroke="#3F3F46" strokeWidth="2" />
          <circle cx="192" cy="128" r="9" fill="#27272A" />
          {/* D-pad */}
          <rect x="78" y="88" width="24" height="8" rx="2.5" fill={isLightBody ? '#D4D4D8' : '#3F3F46'} />
          <rect x="86" y="80" width="8" height="24" rx="2.5" fill={isLightBody ? '#D4D4D8' : '#3F3F46'} />
          {/* Face buttons */}
          <circle cx="230" cy="80" r="5" fill="#27272A" stroke="#52525B" strokeWidth="1" />
          <circle cx="230" cy="102" r="5" fill="#27272A" stroke="#52525B" strokeWidth="1" />
          <circle cx="219" cy="91" r="5" fill="#27272A" stroke="#52525B" strokeWidth="1" />
          <circle cx="241" cy="91" r="5" fill="#27272A" stroke="#52525B" strokeWidth="1" />
        </svg>
      );
  }
};

export const HeroStudioStage: React.FC<{
  slideIdx: number;
  visualType: VisualModelType;
  colorHex?: string;
  accentHex?: string;
}> = ({ slideIdx, visualType, colorHex = '#1F1F23', accentHex = '#436614' }) => {
  return (
    <div className="relative w-full h-[270px] sm:h-[320px] flex items-end justify-center select-none overflow-hidden">
      {/* Soft circular sage glow behind hardware */}
      <div
        className="absolute -right-8 -top-10 w-[340px] h-[340px] rounded-full opacity-55 dark:opacity-20 pointer-events-none"
        style={{
          background: `radial-gradient(circle, rgba(132,169,68,0.45) 0%, rgba(198,212,167,0.18) 65%, transparent 75%)`,
        }}
      />

      {/* Botanical foliage silhouette bottom-right (subtle organic studio feel) */}
      <svg
        viewBox="0 0 120 110"
        className="hidden sm:block absolute -right-2 -bottom-1 w-28 h-24 opacity-30 dark:opacity-15 pointer-events-none text-[#4D6E1B]"
        aria-hidden="true"
      >
        <path d="M90 110 C82 72, 62 46, 36 22 C60 40, 78 60, 94 110 Z" fill="currentColor" />
        <path d="M96 110 C98 76, 108 48, 118 28 C110 56, 104 82, 99 110 Z" fill="currentColor" />
        <path d="M84 110 C70 88, 44 76, 18 70 C46 70, 68 82, 88 110 Z" fill="currentColor" />
      </svg>

      {/* Architectural stone studio pedestal */}
      <div
        className="w-[88%] max-w-[420px] h-[54px] rounded-t-2xl border-t border-white/70 dark:border-white/10 shadow-[inset_0_8px_18px_rgba(255,255,255,0.6)] dark:shadow-none bg-gradient-to-b from-[#ECECE6] via-[#E1E2D8] to-[#D4D6CA] dark:from-[#23281E] dark:to-[#181C15]"
        aria-hidden="true"
      />

      {slideIdx === 0 ? (
        /* Curated Multi-Device Ecosystem Composition matching the studio showcase */
        <div className="absolute inset-x-0 bottom-[26px] flex items-end justify-center gap-0 pointer-events-none px-4">
          <div className="w-[165px] sm:w-[215px] -mr-10 sm:-mr-12 z-10 drop-shadow-[0_14px_18px_rgba(0,0,0,0.22)]">
            <HardwareVisual type="headset-over-ear" colorHex="#1C1C20" accentHex="#436614" />
          </div>
          <div className="w-[130px] sm:w-[165px] -mx-6 z-0 -translate-y-4 drop-shadow-[0_14px_20px_rgba(0,0,0,0.18)]">
            <HardwareVisual type="phone-flagship" colorHex="#4B4B52" accentHex="#436614" />
          </div>
          <div className="w-[95px] sm:w-[120px] -ml-14 sm:-ml-16 z-20 translate-y-1 drop-shadow-[0_10px_14px_rgba(0,0,0,0.26)]">
            <HardwareVisual type="watch-ultra" colorHex="#1C1C1E" accentHex="#65A30D" />
          </div>
          <div className="w-[100px] sm:w-[128px] -ml-5 z-20 translate-y-2 drop-shadow-[0_12px_16px_rgba(0,0,0,0.16)]">
            <HardwareVisual type="earbuds-pro" colorHex="#F4F4F5" accentHex="#436614" />
          </div>
        </div>
      ) : (
        <div className="absolute inset-x-0 bottom-[28px] flex items-end justify-center pointer-events-none px-6">
          <div className="w-[260px] sm:w-[320px] aspect-[4/3] drop-shadow-[0_16px_22px_rgba(0,0,0,0.2)]">
            <HardwareVisual type={visualType} colorHex={colorHex} accentHex={accentHex} />
          </div>
        </div>
      )}

      {/* Handcrafted SVG Calligraphic Tagline */}
      <svg
        viewBox="0 0 180 76"
        className="hidden md:block absolute right-3 top-6 w-36 h-16 text-[#18181B] dark:text-zinc-200 pointer-events-none"
        aria-hidden="true"
      >
        <text
          x="18"
          y="28"
          fill="currentColor"
          fontSize="21"
          fontStyle="italic"
          fontFamily="Georgia, 'Times New Roman', serif"
          transform="rotate(-8 18 28)"
        >
          Upgrade
        </text>
        <text
          x="14"
          y="53"
          fill="currentColor"
          fontSize="21"
          fontStyle="italic"
          fontFamily="Georgia, 'Times New Roman', serif"
          transform="rotate(-8 14 53)"
        >
          Your World
        </text>
        <path
          d="M16 66 Q75 50 148 48"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
};

export const ArticleCoverVisual: React.FC<{
  variant: 'acoustics' | 'optics' | 'silicon' | 'desk-ecosystem';
  className?: string;
}> = ({ variant, className = 'w-full h-full' }) => {
  switch (variant) {
    case 'acoustics':
      return (
        <svg viewBox="0 0 480 280" className={className} role="img" aria-label="Acoustic frequency curve illustration">
          <rect width="480" height="280" fill="#18181B" />
          <g opacity="0.18" stroke="#A1A1AA" strokeWidth="1">
            {[60, 110, 160, 210].map((y) => (
              <line key={y} x1="36" y1={y} x2="444" y2={y} />
            ))}
            {[100, 180, 260, 340, 420].map((x) => (
              <line key={x} x1={x} y1="32" x2={x} y2="248" />
            ))}
          </g>
          <path
            d="M36 178 C95 178, 120 88, 182 92 C240 96, 260 156, 315 138 C365 122, 390 105, 444 134"
            fill="none"
            stroke="#F4F4F5"
            strokeWidth="3"
          />
          <path
            d="M36 196 C105 196, 138 148, 200 154 C265 160, 290 198, 345 178 C390 162, 412 152, 444 166"
            fill="none"
            stroke="#38BDF8"
            strokeWidth="2"
            strokeDasharray="6 4"
          />
          <circle cx="182" cy="92" r="5" fill="#F4F4F5" />
          <circle cx="315" cy="138" r="5" fill="#38BDF8" />
        </svg>
      );
    case 'optics':
      return (
        <svg viewBox="0 0 480 280" className={className} role="img" aria-label="Camera lens optical elements diagram">
          <rect width="480" height="280" fill="#1C1C20" />
          <line x1="40" y1="140" x2="440" y2="140" stroke="#52525B" strokeDasharray="5 5" />
          {/* Optical lens elements cross-section */}
          <path d="M120 75 Q148 140 120 205 Q108 140 120 75 Z" fill="rgba(56,189,248,0.22)" stroke="#7DD3FC" strokeWidth="1.5" />
          <path d="M175 62 Q212 140 175 218 L195 218 Q228 140 195 62 Z" fill="rgba(244,244,245,0.12)" stroke="#E4E4E7" strokeWidth="1.5" />
          <rect x="242" y="88" width="12" height="104" rx="4" fill="rgba(251,191,36,0.25)" stroke="#FBBF24" strokeWidth="1.5" />
          <path d="M292 78 Q265 140 292 202 L308 202 Q284 140 308 78 Z" fill="rgba(56,189,248,0.18)" stroke="#7DD3FC" strokeWidth="1.5" />
          {/* Sensor plane */}
          <rect x="368" y="82" width="14" height="116" rx="2" fill="#27272A" stroke="#F4F4F5" strokeWidth="2" />
          <line x1="70" y1="95" x2="368" y2="140" stroke="rgba(255,255,255,0.35)" strokeWidth="1.2" />
          <line x1="70" y1="185" x2="368" y2="140" stroke="rgba(255,255,255,0.35)" strokeWidth="1.2" />
        </svg>
      );
    case 'silicon':
      return (
        <svg viewBox="0 0 480 280" className={className} role="img" aria-label="Silicon processor die layout">
          <rect width="480" height="280" fill="#141417" />
          <rect x="130" y="45" width="220" height="190" rx="14" fill="#1F1F24" stroke="#3F3F46" strokeWidth="2" />
          {/* Core blocks */}
          <rect x="150" y="65" width="84" height="68" rx="6" fill="#27272A" stroke="#71717A" />
          <rect x="246" y="65" width="84" height="68" rx="6" fill="#27272A" stroke="#71717A" />
          <rect x="150" y="146" width="180" height="68" rx="6" fill="#18181B" stroke="#38BDF8" strokeWidth="1.5" />
          {/* Traces */}
          {[80, 100, 120, 160, 180, 200].map((y) => (
            <React.Fragment key={y}>
              <line x1="88" y1={y} x2="130" y2={y} stroke="#52525B" strokeWidth="2" />
              <line x1="350" y1={y} x2="392" y2={y} stroke="#52525B" strokeWidth="2" />
            </React.Fragment>
          ))}
        </svg>
      );
    case 'desk-ecosystem':
      return (
        <svg viewBox="0 0 480 280" className={className} role="img" aria-label="Minimalist carry gear composition">
          <rect width="480" height="280" fill="#EAEAEF" />
          {/* Desk mat */}
          <rect x="52" y="44" width="376" height="192" rx="18" fill="#FFFFFF" stroke="#D4D4D8" strokeWidth="1.5" />
          {/* Phone outline */}
          <rect x="86" y="76" width="66" height="128" rx="12" fill="#18181B" />
          <rect x="92" y="82" width="54" height="116" rx="8" fill="#27272A" />
          {/* Watch outline */}
          <rect x="184" y="102" width="58" height="76" rx="14" fill="#27272A" stroke="#71717A" strokeWidth="2" />
          <circle cx="213" cy="140" r="16" fill="none" stroke="#F97316" strokeWidth="3.5" strokeDasharray="74 100" />
          {/* USB-C cable path */}
          <path d="M276 92 C310 92, 310 188, 344 188 L392 188" fill="none" stroke="#18181B" strokeWidth="3" strokeLinecap="round" />
          <rect x="352" y="72" width="44" height="44" rx="10" fill="#18181B" />
          <circle cx="374" cy="94" r="10" fill="none" stroke="#FAFAFA" strokeWidth="2" />
        </svg>
      );
  }
};
