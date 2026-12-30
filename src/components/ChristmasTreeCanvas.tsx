import React from 'react';
import {
  GarlandId,
  LIGHTS_OPTIONS,
  LightsId,
  ORNAMENT_COLORS,
  ORNAMENT_SLOTS,
  OrnamentColor,
  OrnamentKind,
  parseOrnamentToken,
  SkirtId,
  TopperId,
  TREE_COLOR_PALETTES,
  TreeColorId,
  TreeStyleId,
} from '../types/tree';

interface ChristmasTreeCanvasProps {
  treeColor: TreeColorId;
  treeStyle: TreeStyleId;
  lights: LightsId;
  garland: GarlandId;
  topper: TopperId;
  skirt: SkirtId;
  ornaments: string[];
  editableSlots?: boolean;
  activeSlotId?: string | null;
  onSlotClick?: (slotId: string) => void;
  className?: string;
}

const LIGHT_POSITIONS = [
  { x: 196, y: 120 }, { x: 226, y: 132 },
  { x: 175, y: 172 }, { x: 210, y: 182 }, { x: 246, y: 176 },
  { x: 156, y: 228 }, { x: 192, y: 238 }, { x: 228, y: 242 }, { x: 266, y: 232 },
  { x: 132, y: 292 }, { x: 170, y: 304 }, { x: 212, y: 306 }, { x: 254, y: 302 }, { x: 292, y: 292 },
  { x: 112, y: 360 }, { x: 152, y: 372 }, { x: 194, y: 378 }, { x: 236, y: 376 }, { x: 278, y: 370 }, { x: 312, y: 356 },
  { x: 96, y: 406 }, { x: 138, y: 416 }, { x: 188, y: 420 }, { x: 238, y: 418 }, { x: 286, y: 414 }, { x: 326, y: 402 },
];

function getColorHex(colorId: OrnamentColor): { hex: string; sheen: string } {
  const found = ORNAMENT_COLORS.find((c) => c.id === colorId);
  return found ? { hex: found.hex, sheen: found.sheen } : { hex: '#B93836', sheen: '#E77774' };
}

function renderOrnamentGlyph(kind: OrnamentKind, colorId: OrnamentColor) {
  const { hex, sheen } = getColorHex(colorId);

  switch (kind) {
    case 'bell':
      return (
        <g>
          <rect x="-2.5" y="-12" width="5" height="3.5" rx="1" fill="#C9A25B" />
          <path
            d="M -7 5 C -7 -4 -5 -9 0 -9 C 5 -9 7 -4 7 5 L 10 9 L -10 9 Z"
            fill={hex}
            stroke="rgba(0,0,0,0.22)"
            strokeWidth="0.9"
          />
          <path d="M -3.5 -5 C -4 -2 -4.5 1 -5.5 5" stroke={sheen} strokeWidth="1.6" strokeLinecap="round" fill="none" opacity="0.65" />
          <circle cx="0" cy="10.5" r="2.6" fill="#E8C77F" />
        </g>
      );

    case 'bow':
      return (
        <g>
          <path d="M -1 0 L -7 12 L -2.5 10 L -1 13 Z" fill={hex} stroke="rgba(0,0,0,0.2)" strokeWidth="0.7" />
          <path d="M 1 0 L 7 12 L 2.5 10 L 1 13 Z" fill={hex} stroke="rgba(0,0,0,0.2)" strokeWidth="0.7" />
          <path d="M 0 -1 C -9 -9 -14 -3 -11 2 C -8 6 -3 2 0 0 Z" fill={hex} stroke={sheen} strokeWidth="0.8" />
          <path d="M 0 -1 C 9 -9 14 -3 11 2 C 8 6 3 2 0 0 Z" fill={hex} stroke={sheen} strokeWidth="0.8" />
          <circle cx="0" cy="-0.5" r="3" fill={sheen} />
        </g>
      );

    case 'snowflake':
      return (
        <g stroke={sheen} strokeWidth="1.9" strokeLinecap="round" fill="none">
          <line x1="0" y1="-11" x2="0" y2="11" />
          <line x1="-9.5" y1="-5.5" x2="9.5" y2="5.5" />
          <line x1="-9.5" y1="5.5" x2="9.5" y2="-5.5" />
          <circle cx="0" cy="0" r="2.6" fill={hex} stroke={sheen} strokeWidth="1.2" />
          <polyline points="-3,-8 0,-5.5 3,-8" strokeWidth="1.3" />
          <polyline points="-3,8 0,5.5 3,8" strokeWidth="1.3" />
        </g>
      );

    case 'cane':
      return (
        <g transform="rotate(-14)">
          <path
            d="M -2 12 L -2 -4 C -2 -10 7 -10 7 -3"
            fill="none"
            stroke="#FAF6EE"
            strokeWidth="5.2"
            strokeLinecap="round"
          />
          <path
            d="M -2 12 L -2 -4 C -2 -10 7 -10 7 -3"
            fill="none"
            stroke={hex}
            strokeWidth="5.2"
            strokeDasharray="3.4 4.2"
            strokeLinecap="butt"
          />
        </g>
      );

    case 'pinecone':
      return (
        <g>
          <ellipse cx="0" cy="2" rx="7.5" ry="10.5" fill="#5D3A26" stroke="#3B2316" strokeWidth="0.8" />
          <path d="M -5 -4 Q 0 -1 5 -4" stroke={hex} strokeWidth="1.7" fill="none" strokeLinecap="round" opacity="0.85" />
          <path d="M -6.5 0.5 Q 0 4 6.5 0.5" stroke={sheen} strokeWidth="1.6" fill="none" strokeLinecap="round" opacity="0.7" />
          <path d="M -6 5 Q 0 8.5 6 5" stroke={hex} strokeWidth="1.6" fill="none" strokeLinecap="round" opacity="0.85" />
          <path d="M -3.5 9.2 Q 0 11.2 3.5 9.2" stroke={sheen} strokeWidth="1.3" fill="none" strokeLinecap="round" opacity="0.65" />
          <rect x="-2" y="-11" width="4" height="3" rx="0.8" fill="#D4A857" />
        </g>
      );

    case 'starCharm':
      return (
        <g>
          <polygon
            points="0,-11 3.1,-3.8 10.8,-3.2 4.9,1.9 6.7,9.5 0,5.3 -6.7,9.5 -4.9,1.9 -10.8,-3.2 -3.1,-3.8"
            fill={hex}
            stroke={sheen}
            strokeWidth="1.1"
            strokeLinejoin="round"
          />
          <circle cx="-1.5" cy="-2.5" r="1.5" fill={sheen} opacity="0.8" />
        </g>
      );

    case 'heartCharm':
      return (
        <g>
          <rect x="-2.2" y="-11" width="4.4" height="3.2" rx="0.8" fill="#D4A857" />
          <path
            d="M 0 9.5 C -10.5 3 -11.5 -5.5 -5.5 -7.5 C -2.2 -8.6 0 -6 0 -4 C 0 -6 2.2 -8.6 5.5 -7.5 C 11.5 -5.5 10.5 3 0 9.5 Z"
            fill={hex}
            stroke="rgba(0,0,0,0.2)"
            strokeWidth="0.8"
          />
          <path d="M -5.5 -3.5 C -6.8 -1.5 -5.5 1 -4 2.2" stroke={sheen} strokeWidth="1.4" strokeLinecap="round" fill="none" opacity="0.7" />
        </g>
      );

    case 'bauble':
    default:
      return (
        <g>
          <rect x="-3" y="-12.5" width="6" height="4" rx="1" fill="#D4A857" />
          <circle cx="0" cy="0" r="9.8" fill={hex} stroke="rgba(0,0,0,0.22)" strokeWidth="0.9" />
          <ellipse cx="-3.4" cy="-3.4" rx="2.6" ry="3.8" transform="rotate(28 -3.4 -3.4)" fill={sheen} opacity="0.55" />
          <circle cx="-1.5" cy="-5.2" r="1.1" fill="#FFFFFF" opacity="0.8" />
        </g>
      );
  }
}

function renderTopper(topper: TopperId) {
  switch (topper) {
    case 'moon':
      return (
        <g transform="translate(210 44)">
          <circle cx="0" cy="0" r="24" fill="rgba(244, 214, 140, 0.22)" />
          <path
            d="M 6 -17 A 18 18 0 1 0 15 11 A 14 14 0 1 1 6 -17 Z"
            fill="#E7C26F"
            stroke="#FAF0D2"
            strokeWidth="1.2"
          />
          <circle cx="9" cy="-4" r="2.2" fill="#FFF7DE" />
        </g>
      );
    case 'bow':
      return (
        <g transform="translate(210 48)">
          <path d="M -2 2 L -16 32 L -5 27 L -2 34 Z" fill="#A62C2B" stroke="#7A1F1E" strokeWidth="1" />
          <path d="M 2 2 L 16 32 L 5 27 L 2 34 Z" fill="#A62C2B" stroke="#7A1F1E" strokeWidth="1" />
          <path d="M 0 0 C -18 -18 -30 -5 -24 6 C -18 16 -6 6 0 2 Z" fill="#C23836" stroke="#E5726F" strokeWidth="1" />
          <path d="M 0 0 C 18 -18 30 -5 24 6 C 18 16 6 6 0 2 Z" fill="#C23836" stroke="#E5726F" strokeWidth="1" />
          <circle cx="0" cy="1" r="6" fill="#D4A857" stroke="#F6DFA9" strokeWidth="1" />
        </g>
      );
    case 'crystal':
      return (
        <g transform="translate(210 44)">
          <circle cx="0" cy="0" r="25" fill="rgba(220, 240, 250, 0.22)" />
          <g stroke="#FAF6EE" strokeWidth="2.8" strokeLinecap="round" fill="none">
            <line x1="0" y1="-22" x2="0" y2="22" />
            <line x1="-19" y1="-11" x2="19" y2="11" />
            <line x1="-19" y1="11" x2="19" y2="-11" />
            <polyline points="-5,-15 0,-10 5,-15" strokeWidth="2" />
            <polyline points="-5,15 0,10 5,15" strokeWidth="2" />
          </g>
          <polygon points="0,-7 6,0 0,7 -6,0" fill="#DCEEF5" stroke="#FFFFFF" strokeWidth="1" />
        </g>
      );
    case 'star':
    default:
      return (
        <g transform="translate(210 44)">
          <circle cx="0" cy="0" r="28" fill="rgba(244, 208, 120, 0.26)" />
          <polygon
            points="0,-24 6.2,-7.6 23.5,-6.8 10,3.8 14.5,20.5 0,10.8 -14.5,20.5 -10,3.8 -23.5,-6.8 -6.2,-7.6"
            fill="url(#topperGoldGrad)"
            stroke="#FFF4CF"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <polygon points="0,-13 2.5,-2 13,0 2.5,2 0,13 -2.5,2 -13,0 -2.5,-2" fill="#FFF8E2" opacity="0.55" />
        </g>
      );
  }
}

function renderSkirt(skirt: SkirtId) {
  switch (skirt) {
    case 'knit':
      return (
        <g>
          <ellipse cx="210" cy="466" rx="108" ry="18" fill="rgba(0,0,0,0.28)" />
          <path
            d="M 118 468 Q 134 434 210 434 Q 286 434 302 468 Q 256 482 210 482 Q 164 482 118 468 Z"
            fill="#EAE2D3"
            stroke="#C9BDA7"
            strokeWidth="1.5"
          />
          <path d="M 150 444 Q 165 460 156 474" stroke="#CEC2AC" strokeWidth="1.5" fill="none" />
          <path d="M 184 437 Q 192 456 188 479" stroke="#CEC2AC" strokeWidth="1.5" fill="none" />
          <path d="M 210 435 L 210 481" stroke="#CEC2AC" strokeWidth="1.5" fill="none" />
          <path d="M 236 437 Q 228 456 232 479" stroke="#CEC2AC" strokeWidth="1.5" fill="none" />
          <path d="M 270 444 Q 255 460 264 474" stroke="#CEC2AC" strokeWidth="1.5" fill="none" />
        </g>
      );
    case 'plaid':
      return (
        <g>
          <ellipse cx="210" cy="466" rx="108" ry="18" fill="rgba(0,0,0,0.3)" />
          <path
            d="M 116 468 Q 138 434 210 434 Q 282 434 304 468 Q 256 482 210 482 Q 164 482 116 468 Z"
            fill="#8D2B2A"
            stroke="#631C1B"
            strokeWidth="1.5"
          />
          <path d="M 134 452 Q 210 442 286 452" stroke="#1E4637" strokeWidth="6" fill="none" opacity="0.65" />
          <path d="M 128 463 Q 210 456 292 463" stroke="#D4A857" strokeWidth="2" fill="none" opacity="0.7" />
          <path d="M 176 436 L 166 479" stroke="#1E4637" strokeWidth="5" opacity="0.6" />
          <path d="M 244 436 L 254 479" stroke="#1E4637" strokeWidth="5" opacity="0.6" />
          <path d="M 210 435 L 210 482" stroke="#D4A857" strokeWidth="2" opacity="0.7" />
        </g>
      );
    case 'brass':
      return (
        <g>
          <ellipse cx="210" cy="468" rx="74" ry="12" fill="rgba(0,0,0,0.32)" />
          <path d="M 192 432 L 154 468" stroke="#C89E4F" strokeWidth="7" strokeLinecap="round" />
          <path d="M 228 432 L 266 468" stroke="#C89E4F" strokeWidth="7" strokeLinecap="round" />
          <path d="M 210 434 L 210 472" stroke="#E4C174" strokeWidth="7" strokeLinecap="round" />
          <ellipse cx="210" cy="436" rx="22" ry="7" fill="#B58B3F" stroke="#F0D18D" strokeWidth="1.2" />
        </g>
      );
    case 'basket':
    default:
      return (
        <g>
          <ellipse cx="210" cy="470" rx="68" ry="12" fill="rgba(0,0,0,0.32)" />
          <path
            d="M 164 428 L 256 428 L 268 470 Q 210 480 152 470 Z"
            fill="#8D6843"
            stroke="#5D4127"
            strokeWidth="1.4"
          />
          <line x1="160" y1="440" x2="260" y2="440" stroke="#5D4127" strokeWidth="1.4" opacity="0.7" />
          <line x1="156" y1="452" x2="264" y2="452" stroke="#5D4127" strokeWidth="1.4" opacity="0.7" />
          <line x1="154" y1="464" x2="266" y2="464" stroke="#5D4127" strokeWidth="1.4" opacity="0.7" />
          <line x1="184" y1="428" x2="178" y2="473" stroke="#AD865C" strokeWidth="1.4" opacity="0.6" />
          <line x1="210" y1="428" x2="210" y2="475" stroke="#AD865C" strokeWidth="1.4" opacity="0.6" />
          <line x1="236" y1="428" x2="242" y2="473" stroke="#AD865C" strokeWidth="1.4" opacity="0.6" />
          <ellipse cx="210" cy="428" rx="46" ry="7" fill="#A67E53" stroke="#5D4127" strokeWidth="1.2" />
        </g>
      );
  }
}

export const ChristmasTreeCanvas: React.FC<ChristmasTreeCanvasProps> = ({
  treeColor,
  treeStyle,
  lights,
  garland,
  topper,
  skirt,
  ornaments,
  editableSlots = false,
  activeSlotId = null,
  onSlotClick,
  className = '',
}) => {
  const palette = TREE_COLOR_PALETTES[treeColor] || TREE_COLOR_PALETTES.spruce;
  const lightOption = LIGHTS_OPTIONS.find((l) => l.id === lights) || LIGHTS_OPTIONS[0];

  const placedBySlot = new Map<string, { kind: OrnamentKind; color: OrnamentColor }>();
  ornaments.forEach((tok) => {
    const parsed = parseOrnamentToken(tok);
    if (parsed) {
      placedBySlot.set(parsed.slotId, { kind: parsed.kind, color: parsed.color });
    }
  });

  // Silhouette tier geometries
  const tiers =
    treeStyle === 'alpine'
      ? [
          { d: 'M 210 56 L 160 150 Q 210 166 260 150 Z', shade: palette.light },
          { d: 'M 210 108 L 140 218 Q 210 236 280 218 Z', shade: palette.mid },
          { d: 'M 210 168 L 122 292 Q 210 314 298 292 Z', shade: palette.dark },
          { d: 'M 210 234 L 100 364 Q 210 390 320 364 Z', shade: palette.mid },
          { d: 'M 210 302 L 84 426 Q 210 452 336 426 Z', shade: palette.dark },
        ]
      : treeStyle === 'nordic'
      ? [
          { d: 'M 210 56 L 154 148 Q 180 158 210 144 Q 240 158 266 148 Z', shade: palette.light },
          { d: 'M 210 112 L 130 218 Q 170 232 210 216 Q 250 232 290 218 Z', shade: palette.mid },
          { d: 'M 210 176 L 104 294 Q 156 314 210 292 Q 264 314 316 294 Z', shade: palette.dark },
          { d: 'M 210 246 L 82 368 Q 146 392 210 366 Q 274 392 338 368 Z', shade: palette.mid },
          { d: 'M 210 316 L 68 424 Q 140 448 210 422 Q 280 448 352 424 Z', shade: palette.dark },
        ]
      : [
          // classic full scalloped evergreen
          { d: 'M 210 54 C 194 98 168 128 148 152 Q 178 168 210 158 Q 242 168 272 152 C 252 128 226 98 210 54 Z', shade: palette.light },
          { d: 'M 210 108 C 186 154 148 192 124 222 Q 168 242 210 226 Q 252 242 296 222 C 272 192 234 154 210 108 Z', shade: palette.mid },
          { d: 'M 210 174 C 176 224 134 264 102 298 Q 154 322 210 302 Q 266 322 318 298 C 286 264 244 224 210 174 Z', shade: palette.dark },
          { d: 'M 210 242 C 166 298 118 338 82 372 Q 146 398 210 374 Q 274 398 338 372 C 302 338 254 298 210 242 Z', shade: palette.mid },
          { d: 'M 210 308 C 162 358 106 396 68 424 Q 140 452 210 426 Q 280 452 352 424 C 314 396 258 358 210 308 Z', shade: palette.dark },
        ];

  const garlandStroke =
    garland === 'gold'
      ? '#D4A857'
      : garland === 'cranberry'
      ? '#B93836'
      : garland === 'cedar'
      ? '#EFE6D5'
      : 'transparent';

  return (
    <svg
      viewBox="0 0 420 500"
      className={`select-none ${className}`}
      role="img"
      aria-label="Decorated virtual Christmas tree"
    >
      <defs>
        <linearGradient id="topperGoldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFF0B8" />
          <stop offset="52%" stopColor="#D4A857" />
          <stop offset="100%" stopColor="#A67C2E" />
        </linearGradient>
        <radialGradient id="treeAmbientHalo" cx="50%" cy="48%" r="46%">
          <stop offset="0%" stopColor={lights === 'off' ? 'rgba(212,168,87,0.04)' : lightOption.glow} stopOpacity="0.22" />
          <stop offset="100%" stopColor="transparent" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="trunkGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#3B2618" />
          <stop offset="50%" stopColor="#63422B" />
          <stop offset="100%" stopColor="#362215" />
        </linearGradient>
      </defs>

      {/* Soft ambient aura behind illuminated tree */}
      <ellipse cx="210" cy="255" rx="188" ry="205" fill="url(#treeAmbientHalo)" />

      {/* Trunk */}
      <rect x="192" y="408" width="36" height="44" rx="4" fill="url(#trunkGrad)" />

      {/* Skirt / Basket */}
      {renderSkirt(skirt)}

      {/* Layered evergreen tiers rendered bottom-to-top for natural overlap */}
      {[...tiers].reverse().map((tier, idx) => (
        <g key={idx}>
          <path d={tier.d} fill={tier.shade} />
          {/* Soft upper highlight rim for tactile frosted/pine depth */}
          <path
            d={tier.d}
            fill="none"
            stroke={palette.highlight}
            strokeWidth="2.4"
            strokeOpacity="0.32"
          />
        </g>
      ))}

      {/* Draped garlands */}
      {garland !== 'none' && (
        <g fill="none" strokeLinecap="round">
          <path
            d="M 164 152 Q 210 184 256 154"
            stroke={garlandStroke}
            strokeWidth={garland === 'cedar' ? 7 : 5}
            strokeDasharray={garland === 'cedar' ? undefined : '1 9'}
            opacity="0.92"
          />
          <path
            d="M 134 224 Q 210 264 288 224"
            stroke={garlandStroke}
            strokeWidth={garland === 'cedar' ? 8 : 5.5}
            strokeDasharray={garland === 'cedar' ? undefined : '1 10'}
            opacity="0.92"
          />
          <path
            d="M 106 300 Q 210 348 314 300"
            stroke={garlandStroke}
            strokeWidth={garland === 'cedar' ? 8.5 : 6}
            strokeDasharray={garland === 'cedar' ? undefined : '1 10.5'}
            opacity="0.92"
          />
          <path
            d="M 86 376 Q 210 424 334 374"
            stroke={garlandStroke}
            strokeWidth={garland === 'cedar' ? 9 : 6}
            strokeDasharray={garland === 'cedar' ? undefined : '1 11'}
            opacity="0.9"
          />
        </g>
      )}

      {/* Twinkling Fairy Lights */}
      {lights !== 'off' && (
        <g>
          {LIGHT_POSITIONS.map((pos, idx) => {
            const bulbColor = lightOption.colors[idx % lightOption.colors.length];
            const duration = 2.2 + ((idx * 17) % 19) * 0.1;
            const delay = -((idx * 0.43) % 3);
            return (
              <g
                key={idx}
                className="fairy-bulb"
                style={
                  {
                    '--bulb-duration': `${duration}s`,
                    '--bulb-delay': `${delay}s`,
                  } as React.CSSProperties
                }
              >
                <circle cx={pos.x} cy={pos.y} r="9" fill={bulbColor} opacity="0.22" />
                <circle cx={pos.x} cy={pos.y} r="4.2" fill={bulbColor} />
                <circle cx={pos.x - 1} cy={pos.y - 1} r="1.4" fill="#FFFFFF" opacity="0.9" />
              </g>
            );
          })}
        </g>
      )}

      {/* Placed ornaments & interactive placement slots */}
      {ORNAMENT_SLOTS.map((slot) => {
        const placed = placedBySlot.get(slot.id);
        const isActive = activeSlotId === slot.id;
        const scale = slot.scale || 1;

        if (!placed && !editableSlots) return null;

        return (
          <g
            key={slot.id}
            transform={`translate(${slot.x} ${slot.y}) scale(${scale})`}
            onClick={editableSlots && onSlotClick ? () => onSlotClick(slot.id) : undefined}
            className={editableSlots ? 'cursor-pointer transition-transform duration-150 hover:scale-110' : undefined}
            role={editableSlots ? 'button' : undefined}
            aria-label={
              editableSlots
                ? placed
                  ? `Replace or remove ornament on branch ${slot.id}`
                  : `Hang ornament on branch ${slot.id}`
                : undefined
            }
          >
            {editableSlots && (
              <>
                <circle cx="0" cy="0" r="22" fill="transparent" />
                <circle
                  cx="0"
                  cy="0"
                  r="14.5"
                  fill={placed ? 'rgba(212,168,87,0.06)' : 'rgba(250,246,238,0.16)'}
                  stroke={isActive ? '#FAF6EE' : 'rgba(250,246,238,0.5)'}
                  strokeWidth={isActive ? '2' : '1.2'}
                  strokeDasharray={placed ? undefined : '3 3'}
                />
              </>
            )}
            {placed ? (
              renderOrnamentGlyph(placed.kind, placed.color)
            ) : editableSlots ? (
              <g stroke="#FAF6EE" strokeWidth="1.6" strokeLinecap="round" opacity="0.85">
                <line x1="-4" y1="0" x2="4" y2="0" />
                <line x1="0" y1="-4" x2="0" y2="4" />
              </g>
            ) : null}
          </g>
        );
      })}

      {/* Tree Topper */}
      {renderTopper(topper)}
    </svg>
  );
};
