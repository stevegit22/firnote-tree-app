import React from 'react';
import {
  BOX_STYLES,
  BoxStyleId,
  PaperPatternId,
  RIBBON_STYLES,
  RibbonStyleId,
  TagShapeId,
} from '../types/tree';

interface GiftBoxSvgProps {
  boxStyle: BoxStyleId;
  ribbonStyle: RibbonStyleId;
  pattern: PaperPatternId;
  tagShape: TagShapeId;
  isOpened?: boolean;
  className?: string;
}

function renderTagGlyph(tagShape: TagShapeId, color: string) {
  switch (tagShape) {
    case 'heart':
      return (
        <path
          d="M 0 3.5 C -4 1 -4.4 -2 -2 -3 C -0.8 -3.4 0 -2 0 -1.3 C 0 -2 0.8 -3.4 2 -3 C 4.4 -2 4 1 0 3.5 Z"
          fill={color}
        />
      );
    case 'snowflake':
      return (
        <g stroke={color} strokeWidth="1.2" strokeLinecap="round">
          <line x1="0" y1="-3.5" x2="0" y2="3.5" />
          <line x1="-3.2" y1="-1.8" x2="3.2" y2="1.8" />
          <line x1="-3.2" y1="1.8" x2="3.2" y2="-1.8" />
        </g>
      );
    case 'bell':
      return <path d="M -2.5 2 C -2.5 -1 -1.5 -3 0 -3 C 1.5 -3 2.5 -1 2.5 2 L 3.4 3.4 L -3.4 3.4 Z" fill={color} />;
    case 'pine':
      return <path d="M 0 -3.8 L -3.2 1.8 L -1 1.8 L -3.5 3.8 L 3.5 3.8 L 1 1.8 L 3.2 1.8 Z" fill={color} />;
    case 'sparkle':
      return <path d="M 0 -4 L 1.1 -1.1 L 4 0 L 1.1 1.1 L 0 4 L -1.1 1.1 L -4 0 L -1.1 -1.1 Z" fill={color} />;
    case 'star':
    default:
      return (
        <polygon
          points="0,-3.8 1.1,-1.3 3.8,-1.1 1.7,0.7 2.4,3.4 0,1.9 -2.4,3.4 -1.7,0.7 -3.8,-1.1 -1.1,-1.3"
          fill={color}
        />
      );
  }
}

export const GiftBoxSvg: React.FC<GiftBoxSvgProps> = ({
  boxStyle,
  ribbonStyle,
  pattern,
  tagShape,
  isOpened = false,
  className = '',
}) => {
  const box = BOX_STYLES.find((b) => b.id === boxStyle) || BOX_STYLES[0];
  const ribbon = RIBBON_STYLES.find((r) => r.id === ribbonStyle) || RIBBON_STYLES[0];
  const patternId = `gift-pat-${boxStyle}-${ribbonStyle}-${pattern}`;
  const clipId = `gift-clip-${boxStyle}-${pattern}`;

  return (
    <svg viewBox="0 0 120 120" className={`select-none ${className}`} role="img" aria-label="Wrapped gift box">
      <defs>
        <clipPath id={clipId}>
          <rect x="18" y="48" width="84" height="58" rx="4" />
        </clipPath>
        {pattern === 'striped' && (
          <pattern id={patternId} width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(25)">
            <rect width="14" height="14" fill={box.base} />
            <rect width="4" height="14" fill="rgba(255,255,255,0.14)" />
          </pattern>
        )}
        {pattern === 'polka' && (
          <pattern id={patternId} width="16" height="16" patternUnits="userSpaceOnUse">
            <rect width="16" height="16" fill={box.base} />
            <circle cx="4" cy="4" r="2" fill="rgba(255,255,255,0.22)" />
            <circle cx="12" cy="12" r="1.8" fill="rgba(255,255,255,0.18)" />
          </pattern>
        )}
        {pattern === 'plaid' && (
          <pattern id={patternId} width="20" height="20" patternUnits="userSpaceOnUse">
            <rect width="20" height="20" fill={box.base} />
            <rect x="0" y="7" width="20" height="4" fill="rgba(0,0,0,0.2)" />
            <rect x="7" y="0" width="4" height="20" fill="rgba(0,0,0,0.2)" />
            <rect x="0" y="9" width="20" height="1.2" fill="rgba(255,255,255,0.24)" />
            <rect x="9" y="0" width="1.2" height="20" fill="rgba(255,255,255,0.24)" />
          </pattern>
        )}
        {pattern === 'botanical' && (
          <pattern id={patternId} width="24" height="24" patternUnits="userSpaceOnUse">
            <rect width="24" height="24" fill={box.base} />
            <path d="M 12 4 L 12 18" stroke="rgba(255,255,255,0.18)" strokeWidth="1.2" strokeLinecap="round" />
            <path d="M 12 7 L 8 10 M 12 7 L 16 10 M 12 12 L 7.5 15.5 M 12 12 L 16.5 15.5" stroke="rgba(255,255,255,0.18)" strokeWidth="1.1" strokeLinecap="round" />
          </pattern>
        )}
      </defs>

      {/* Ground shadow */}
      <ellipse cx="60" cy="108" rx="44" ry="7" fill="rgba(0,0,0,0.34)" />

      {/* Main Box Body */}
      <rect
        x="18"
        y="48"
        width="84"
        height="58"
        rx="4"
        fill={pattern === 'solid' ? box.base : `url(#${patternId})`}
        stroke="rgba(0,0,0,0.18)"
        strokeWidth="1"
      />
      {/* Right side shadow tone */}
      <rect x="82" y="48" width="20" height="58" rx="2" fill={box.shade} opacity="0.32" clipPath={`url(#${clipId})`} />

      {/* Vertical Ribbon */}
      <rect x="53" y="48" width="14" height="58" fill={ribbon.main} />
      <rect x="55" y="48" width="3" height="58" fill={ribbon.shine} opacity="0.55" />

      {/* Horizontal Ribbon */}
      <rect x="18" y="72" width="84" height="10" fill={ribbon.main} />
      <rect x="18" y="73.5" width="84" height="2.2" fill={ribbon.shine} opacity="0.5" />

      {/* Lid group (tilted slightly open when unwrapped) */}
      <g
        style={{
          transformOrigin: '18px 48px',
          transform: isOpened ? 'translate(-6px, -16px) rotate(-18deg)' : 'none',
          transition: 'transform 360ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        {/* Lid shadow under edge */}
        <rect x="18" y="48" width="84" height="5" fill="rgba(0,0,0,0.22)" />
        {/* Lid box */}
        <rect x="13" y="34" width="94" height="16" rx="3.5" fill={box.lid} stroke="rgba(0,0,0,0.16)" strokeWidth="1" />
        {/* Lid ribbon */}
        <rect x="53" y="34" width="14" height="16" fill={ribbon.main} />
        <rect x="55" y="34" width="3" height="16" fill={ribbon.shine} opacity="0.55" />
        {/* Bow Loops */}
        <path
          d="M 59 35 C 44 12 24 22 33 34 C 40 40 53 36 59 35 Z"
          fill={ribbon.main}
          stroke={ribbon.shine}
          strokeWidth="1"
        />
        <path
          d="M 61 35 C 76 12 96 22 87 34 C 80 40 67 36 61 35 Z"
          fill={ribbon.main}
          stroke={ribbon.shine}
          strokeWidth="1"
        />
        <circle cx="60" cy="34" r="5.5" fill={ribbon.main} stroke={ribbon.shine} strokeWidth="1" />
      </g>

      {/* Small gift tag hanging off ribbon */}
      <g transform="translate(76 62) rotate(12)">
        <line x1="-10" y1="-6" x2="0" y2="0" stroke="#EFE6D5" strokeWidth="1.2" />
        <path d="M -5 -4 L 7 -4 L 11 4 L 7 12 L -5 12 Z" fill="#FAF6EE" stroke="rgba(36,27,21,0.22)" strokeWidth="0.9" />
        <circle cx="-2" cy="4" r="1.2" fill="#8C6A2F" />
        <g transform="translate(3.8 4)">{renderTagGlyph(tagShape, box.base === '#DDD3C0' ? '#9E3130' : box.base)}</g>
      </g>
    </svg>
  );
};
