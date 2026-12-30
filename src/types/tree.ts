import midnightBgImg from '../assets/images/backdrop_midnight_window_1798627904809.jpg';
import firesideBgImg from '../assets/images/backdrop_fireside_room_1798627905605.jpg';
import auroraBgImg from '../assets/images/backdrop_snowy_meadow_1798627906112.jpg';
import heroGiftsImg from '../assets/images/hero_gifts_stilllife_1798627906243.jpg';

export type SceneId = 'midnight' | 'fireside' | 'aurora';
export type TreeColorId = 'spruce' | 'frosted' | 'midnight' | 'ivory' | 'berry';
export type TreeStyleId = 'classic' | 'alpine' | 'nordic';
export type LightsId = 'amber' | 'pearl' | 'vintage' | 'off';
export type GarlandId = 'gold' | 'cranberry' | 'cedar' | 'none';
export type TopperId = 'star' | 'moon' | 'bow' | 'crystal';
export type SkirtId = 'basket' | 'knit' | 'plaid' | 'brass';

export type OrnamentKind =
  | 'bauble'
  | 'bell'
  | 'cane'
  | 'snowflake'
  | 'bow'
  | 'pinecone'
  | 'starCharm'
  | 'heartCharm';

export type OrnamentColor =
  | 'crimson'
  | 'brass'
  | 'ivory'
  | 'pine'
  | 'sapphire'
  | 'rose';

export type BoxStyleId = 'emerald' | 'crimson' | 'linen' | 'navy' | 'plum' | 'gold';
export type RibbonStyleId = 'brass' | 'ivory' | 'ruby' | 'pine' | 'silver';
export type PaperPatternId = 'solid' | 'striped' | 'polka' | 'plaid' | 'botanical';
export type TagShapeId = 'star' | 'heart' | 'snowflake' | 'bell' | 'pine' | 'sparkle';

// Client-side validation constants for Supabase public.trees metadata
export const FIELD_LIMITS = {
  ID_MAX: 128,
  ID_PATTERN: /^[a-zA-Z0-9_-]+$/,
  OWNER_NAME_MAX: 50,
  TITLE_MAX: 70,
  GREETING_MAX: 240,
  ORNAMENTS_MAX: 24,
  ORNAMENT_TOKEN_MAX: 40,
  UNLOCK_AT_MAX: 40,
  SENDER_LABEL_MAX: 40,
  MESSAGE_MAX: 1000,
  WISH_WORD_MAX: 60,
} as const;

export interface TreeRecord {
  id: string;
  ownerName: string;
  title: string;
  greeting: string;
  scene: SceneId;
  treeColor: TreeColorId;
  treeStyle: TreeStyleId;
  lights: LightsId;
  garland: GarlandId;
  topper: TopperId;
  skirt: SkirtId;
  snowEnabled: boolean;
  allowAnonymous: boolean;
  ornaments: string[]; // Compact tokens: "slotId:kind:color"
  unlockAt: string; // ISO string
  isUnlocked: boolean;
  publicKey: string;
  encryptedPrivateKey: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type TreeDraft = Omit<
  TreeRecord,
  'id' | 'publicKey' | 'encryptedPrivateKey' | 'createdAt' | 'updatedAt'
>;

export interface GiftRecord {
  id: string;
  treeId: string;
  senderLabel: string;
  isAnonymous: boolean;
  boxStyle: BoxStyleId;
  ribbonStyle: RibbonStyleId;
  pattern: PaperPatternId;
  tagShape: TagShapeId;
  isOpened: boolean;
  createdAt?: unknown;
  createdAtLabel?: string;
}

export interface GiftMessageRecord {
  id: string;
  treeId: string;
  giftId: string;
  senderName: string;
  message: string;
  wishWord: string;
}

export interface SavedTreeRef {
  id: string;
  title: string;
  ownerCode: string;
  savedAt: string;
}

export interface SceneOption {
  id: SceneId;
  name: string;
  subtitle: string;
  imageUrl: string;
  fallbackBg: string;
  isLightRoom: boolean;
}

export const SCENE_OPTIONS: SceneOption[] = [
  {
    id: 'midnight',
    name: 'Midnight Forest',
    subtitle: 'Starlit pine clearing',
    imageUrl: midnightBgImg,
    fallbackBg: 'linear-gradient(180deg, #09171B 0%, #102B2B 60%, #1C2E35 100%)',
    isLightRoom: false,
  },
  {
    id: 'fireside',
    name: 'Fireside Room',
    subtitle: 'Candlelit oak parlor',
    imageUrl: firesideBgImg,
    fallbackBg: 'linear-gradient(180deg, #C7B9A5 0%, #9E8A72 60%, #4A3728 100%)',
    isLightRoom: true,
  },
  {
    id: 'aurora',
    name: 'Aurora Meadow',
    subtitle: 'Moonlit alpine snow',
    imageUrl: auroraBgImg,
    fallbackBg: 'linear-gradient(180deg, #0E2B33 0%, #1D5858 50%, #D9E6EC 100%)',
    isLightRoom: false,
  },
];

export const HERO_GIFTS_IMAGE = heroGiftsImg;

export const TREE_COLOR_PALETTES: Record<
  TreeColorId,
  { name: string; swatch: string; dark: string; mid: string; light: string; highlight: string }
> = {
  spruce: {
    name: 'Nordic Spruce',
    swatch: '#275343',
    dark: '#143328',
    mid: '#1E4637',
    light: '#2D604C',
    highlight: '#4A7F68',
  },
  frosted: {
    name: 'Frosted Pine',
    swatch: '#6F8F85',
    dark: '#2D4842',
    mid: '#44665E',
    light: '#6A8C83',
    highlight: '#C9DDD7',
  },
  midnight: {
    name: 'Blue Cedar',
    swatch: '#2E4A5C',
    dark: '#162835',
    mid: '#233D4E',
    light: '#35576C',
    highlight: '#6388A0',
  },
  ivory: {
    name: 'Snowy Ivory',
    swatch: '#DCD6C8',
    dark: '#8C8473',
    mid: '#B5AC9A',
    light: '#D7D0C0',
    highlight: '#F4F0E6',
  },
  berry: {
    name: 'Winter Plum',
    swatch: '#593341',
    dark: '#301A23',
    mid: '#472734',
    light: '#633849',
    highlight: '#8D596E',
  },
};

export const TREE_STYLE_OPTIONS: { id: TreeStyleId; name: string }[] = [
  { id: 'classic', name: 'Classic Full' },
  { id: 'alpine', name: 'Tall Alpine' },
  { id: 'nordic', name: 'Layered Nordic' },
];

export const LIGHTS_OPTIONS: { id: LightsId; name: string; colors: string[]; glow: string }[] = [
  {
    id: 'amber',
    name: 'Warm Amber',
    colors: ['#FFE194', '#FFD166', '#FFF1C1'],
    glow: 'rgba(255, 214, 112, 0.72)',
  },
  {
    id: 'pearl',
    name: 'Champagne Pearl',
    colors: ['#FFFDF7', '#F2E7D0', '#FFFFFF'],
    glow: 'rgba(255, 248, 228, 0.78)',
  },
  {
    id: 'vintage',
    name: 'Vintage Color',
    colors: ['#E05A4E', '#F2B84B', '#5AB08A', '#6E9CD8'],
    glow: 'rgba(255, 210, 145, 0.5)',
  },
  {
    id: 'off',
    name: 'Unlit',
    colors: [],
    glow: 'transparent',
  },
];

export const GARLAND_OPTIONS: { id: GarlandId; name: string; color: string; accent: string }[] = [
  { id: 'gold', name: 'Brass Beads', color: '#D4A857', accent: '#F4D897' },
  { id: 'cranberry', name: 'Cranberry', color: '#B23A36', accent: '#DC6561' },
  { id: 'cedar', name: 'Champagne Ribbon', color: '#EAE1CF', accent: '#C8B99D' },
  { id: 'none', name: 'None', color: 'transparent', accent: 'transparent' },
];

export const TOPPER_OPTIONS: { id: TopperId; name: string }[] = [
  { id: 'star', name: 'Brass Star' },
  { id: 'moon', name: 'Crescent Moon' },
  { id: 'bow', name: 'Velvet Bow' },
  { id: 'crystal', name: 'Snow Crystal' },
];

export const SKIRT_OPTIONS: { id: SkirtId; name: string }[] = [
  { id: 'basket', name: 'Woven Basket' },
  { id: 'knit', name: 'Cream Knit' },
  { id: 'plaid', name: 'Heritage Plaid' },
  { id: 'brass', name: 'Brass Stand' },
];

export const ORNAMENT_KINDS: { id: OrnamentKind; name: string }[] = [
  { id: 'bauble', name: 'Bauble' },
  { id: 'bell', name: 'Bell' },
  { id: 'bow', name: 'Bow' },
  { id: 'snowflake', name: 'Snowflake' },
  { id: 'cane', name: 'Candy Cane' },
  { id: 'pinecone', name: 'Pinecone' },
  { id: 'starCharm', name: 'Star' },
  { id: 'heartCharm', name: 'Heart' },
];

export const ORNAMENT_COLORS: { id: OrnamentColor; name: string; hex: string; sheen: string }[] = [
  { id: 'crimson', name: 'Berry', hex: '#B93836', sheen: '#E77774' },
  { id: 'brass', name: 'Brass', hex: '#D4A857', sheen: '#F5DEA4' },
  { id: 'ivory', name: 'Pearl', hex: '#F3ECE0', sheen: '#FFFFFF' },
  { id: 'pine', name: 'Sage', hex: '#4B826B', sheen: '#8AC0A9' },
  { id: 'sapphire', name: 'Slate Blue', hex: '#3D6992', sheen: '#85B0D6' },
  { id: 'rose', name: 'Dusty Rose', hex: '#C27C85', sheen: '#E9B9BF' },
];

export const BOX_STYLES: { id: BoxStyleId; name: string; base: string; shade: string; lid: string }[] = [
  { id: 'emerald', name: 'Forest', base: '#244C3E', shade: '#19362C', lid: '#2E5E4D' },
  { id: 'crimson', name: 'Crimson', base: '#9E3130', shade: '#74201F', lid: '#B43E3D' },
  { id: 'linen', name: 'Linen', base: '#DDD3C0', shade: '#BEB29C', lid: '#EAE2D2' },
  { id: 'navy', name: 'Midnight', base: '#223A52', shade: '#162738', lid: '#2C4A68' },
  { id: 'plum', name: 'Plum', base: '#5E3247', shade: '#412130', lid: '#713F57' },
  { id: 'gold', name: 'Champagne', base: '#B58D47', shade: '#8C6A2F', lid: '#C9A25B' },
];

export const RIBBON_STYLES: { id: RibbonStyleId; name: string; main: string; shine: string }[] = [
  { id: 'brass', name: 'Antique Gold', main: '#D4A857', shine: '#F2D69A' },
  { id: 'ivory', name: 'Cream Silk', main: '#F4EDE0', shine: '#FFFFFF' },
  { id: 'ruby', name: 'Ruby Velvet', main: '#C03B39', shine: '#E36C69' },
  { id: 'pine', name: 'Deep Pine', main: '#2E5F4D', shine: '#558B76' },
  { id: 'silver', name: 'Frost Silver', main: '#BDC7CE', shine: '#E6ECEF' },
];

export const PAPER_PATTERNS: { id: PaperPatternId; name: string }[] = [
  { id: 'solid', name: 'Solid' },
  { id: 'striped', name: 'Striped' },
  { id: 'polka', name: 'Snow Dots' },
  { id: 'plaid', name: 'Tartan' },
  { id: 'botanical', name: 'Pine Sprig' },
];

export const TAG_SHAPES: { id: TagShapeId; name: string }[] = [
  { id: 'star', name: 'Star' },
  { id: 'heart', name: 'Heart' },
  { id: 'snowflake', name: 'Snowflake' },
  { id: 'bell', name: 'Bell' },
  { id: 'pine', name: 'Pine' },
  { id: 'sparkle', name: 'Spark' },
];

export interface OrnamentSlot {
  id: string;
  x: number;
  y: number;
  scale?: number;
}

export const ORNAMENT_SLOTS: OrnamentSlot[] = [
  { id: 's1', x: 210, y: 122, scale: 0.9 },
  { id: 's2', x: 182, y: 162, scale: 0.95 },
  { id: 's3', x: 238, y: 168, scale: 0.95 },
  { id: 's4', x: 205, y: 205, scale: 1 },
  { id: 's5', x: 158, y: 222, scale: 1 },
  { id: 's6', x: 262, y: 228, scale: 1 },
  { id: 's7', x: 178, y: 274, scale: 1.05 },
  { id: 's8', x: 236, y: 278, scale: 1.05 },
  { id: 's9', x: 132, y: 294, scale: 1.05 },
  { id: 's10', x: 288, y: 298, scale: 1.05 },
  { id: 's11', x: 154, y: 344, scale: 1.08 },
  { id: 's12', x: 210, y: 348, scale: 1.08 },
  { id: 's13', x: 268, y: 352, scale: 1.08 },
  { id: 's14', x: 112, y: 372, scale: 1.05 },
];

export function parseOrnamentToken(
  token: string
): { slotId: string; kind: OrnamentKind; color: OrnamentColor } | null {
  const parts = token.split(':');
  if (parts.length !== 3) return null;
  const [slotId, kind, color] = parts;
  return {
    slotId,
    kind: kind as OrnamentKind,
    color: color as OrnamentColor,
  };
}

export function formatOrnamentToken(slotId: string, kind: OrnamentKind, color: OrnamentColor): string {
  return `${slotId}:${kind}:${color}`;
}

export const ORNAMENT_PRESETS: { name: string; tokens: string[] }[] = [
  {
    name: 'Classic Heritage',
    tokens: [
      's1:starCharm:brass',
      's2:bauble:crimson',
      's3:bell:brass',
      's4:bow:crimson',
      's5:bauble:ivory',
      's6:cane:crimson',
      's7:pinecone:brass',
      's8:bauble:crimson',
      's9:snowflake:ivory',
      's10:bauble:brass',
      's11:bell:brass',
      's12:heartCharm:crimson',
      's13:bauble:ivory',
      's14:pinecone:brass',
    ],
  },
  {
    name: 'Nordic Pearl',
    tokens: [
      's1:snowflake:ivory',
      's2:bauble:ivory',
      's3:starCharm:brass',
      's4:snowflake:ivory',
      's5:pinecone:brass',
      's6:bauble:pine',
      's7:bow:ivory',
      's8:snowflake:ivory',
      's9:bauble:brass',
      's10:bell:ivory',
      's11:pinecone:brass',
      's12:bauble:ivory',
      's13:snowflake:ivory',
      's14:starCharm:brass',
    ],
  },
  {
    name: 'Winter Berry',
    tokens: [
      's1:heartCharm:rose',
      's2:bauble:crimson',
      's3:bow:ivory',
      's4:bauble:rose',
      's5:bell:brass',
      's6:bauble:crimson',
      's7:snowflake:ivory',
      's8:heartCharm:crimson',
      's9:bauble:sapphire',
      's10:bauble:rose',
      's11:bow:crimson',
      's12:starCharm:brass',
      's13:bauble:sapphire',
      's14:snowflake:ivory',
    ],
  },
];

export function getNextChristmasISO(): string {
  const now = new Date();
  const year = now.getMonth() === 11 && now.getDate() > 25 ? now.getFullYear() + 1 : now.getFullYear();
  return new Date(year, 11, 25, 9, 0, 0).toISOString();
}

export function getNextNewYearISO(): string {
  const now = new Date();
  return new Date(now.getFullYear() + 1, 0, 1, 0, 0, 0).toISOString();
}

export function createDefaultTreeDraft(): TreeDraft {
  return {
    ownerName: '',
    title: '',
    greeting: 'Leave a wrapped note or holiday wish under my tree to open together.',
    scene: 'midnight',
    treeColor: 'spruce',
    treeStyle: 'classic',
    lights: 'amber',
    garland: 'gold',
    topper: 'star',
    skirt: 'knit',
    snowEnabled: true,
    allowAnonymous: true,
    ornaments: [...ORNAMENT_PRESETS[0].tokens],
    unlockAt: getNextNewYearISO(),
    isUnlocked: false,
  };
}

export function sanitizeId(input: string): string {
  return input.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, FIELD_LIMITS.ID_MAX);
}

export function buildTreeShareUrl(treeId: string): string {
  const base = `${window.location.origin}${window.location.pathname}`;
  return `${base}#/tree/${encodeURIComponent(treeId)}`;
}

export function parseTreeIdFromLocation(): string | null {
  try {
    const hash = window.location.hash || '';
    // Match "#/tree/<id>"
    const pathMatch = hash.match(/^#\/?tree\/([^/?#]+)/i);
    if (pathMatch && pathMatch[1]) {
      const clean = sanitizeId(decodeURIComponent(pathMatch[1]));
      if (clean) return clean;
    }
    // Match "#?tree=<id>"
    const qIdx = hash.indexOf('?');
    if (qIdx >= 0) {
      const hashParams = new URLSearchParams(hash.slice(qIdx + 1));
      const rawHashParam = hashParams.get('tree');
      if (rawHashParam) {
        const clean = sanitizeId(rawHashParam);
        if (clean) return clean;
      }
    }
    // Legacy fallback: "?tree=<id>"
    const params = new URLSearchParams(window.location.search);
    const raw = params.get('tree');
    if (!raw) return null;
    const clean = sanitizeId(raw);
    return clean || null;
  } catch {
    return null;
  }
}

// Accepts a raw tree ID, a hash share URL (".../#/tree/<id>"), or a legacy query URL (".../?tree=<id>")
export function extractTreeIdFromInput(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return '';
  const hashMatch = trimmed.match(/#\/?tree\/([^/?#]+)/i);
  if (hashMatch && hashMatch[1]) {
    return sanitizeId(decodeURIComponent(hashMatch[1]));
  }
  try {
    if (trimmed.includes('tree=')) {
      const url = new URL(
        trimmed.startsWith('http') ? trimmed : `https://example.com/${trimmed.replace(/^\//, '')}`
      );
      const param = url.searchParams.get('tree');
      if (param) return sanitizeId(param);
    }
  } catch {
    // Fall through to raw ID cleanup
  }
  return sanitizeId(trimmed);
}

function generateUuidV4(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export function generateSafeTreeId(): string {
  return generateUuidV4();
}

export function generateSafeGiftId(): string {
  return generateUuidV4();
}

export function isTreeCurrentlyUnlocked(tree: TreeRecord): boolean {
  if (tree.isUnlocked) return true;
  const unlockMs = Date.parse(tree.unlockAt);
  if (Number.isNaN(unlockMs)) return false;
  return Date.now() >= unlockMs;
}
