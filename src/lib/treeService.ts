import { supabase, SupabaseTreeRow, isUuid } from './supabase';
import {
  computeCodeLookupHash,
  decryptLetter,
  encryptLetter,
  generateOwnerCode,
  generateTreeKeyBundle,
} from './crypto';
import {
  BoxStyleId,
  createDefaultTreeDraft,
  FIELD_LIMITS,
  generateSafeGiftId,
  generateSafeTreeId,
  GiftMessageRecord,
  GiftRecord,
  PaperPatternId,
  RibbonStyleId,
  sanitizeId,
  SavedTreeRef,
  SCENE_OPTIONS,
  TagShapeId,
  TreeDraft,
  TreeRecord,
} from '../types/tree';

const SAVED_TREES_KEY = 'firnote_saved_trees_v1';
const LOCAL_TREES_CACHE_KEY = 'firnote_trees_cache_v1';

interface StoredCiphertextEntry {
  id: string;
  treeId: string;
  giftId: string;
  ciphertext: string;
  createdAt: string;
}

interface TreeMetadataPayload extends TreeDraft {
  firnoteVersion: number;
  publicKey: string;
  encryptedPrivateKey: string;
  codeHash: string;
  gifts: GiftRecord[];
  giftMessages: Record<string, StoredCiphertextEntry>;
}

interface CachedTreeBundle {
  tree: TreeRecord;
  codeHash: string;
  gifts: GiftRecord[];
  giftMessages: Record<string, StoredCiphertextEntry>;
}

// --- Local browser storage helpers (owner refs + offline fallback cache) ---

export function getSavedTreesLocally(): SavedTreeRef[] {
  try {
    const raw = localStorage.getItem(SAVED_TREES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is SavedTreeRef =>
        item &&
        typeof item.id === 'string' &&
        typeof item.title === 'string' &&
        typeof item.ownerCode === 'string'
    );
  } catch {
    return [];
  }
}

export function saveTreeLocally(ref: SavedTreeRef): void {
  const existing = getSavedTreesLocally().filter((t) => t.id !== ref.id);
  const next = [ref, ...existing].slice(0, 30);
  try {
    localStorage.setItem(SAVED_TREES_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota issues
  }
}

export function removeSavedTreeLocally(treeId: string): void {
  const next = getSavedTreesLocally().filter((t) => t.id !== treeId);
  try {
    localStorage.setItem(SAVED_TREES_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota issues
  }
}

export function getSavedOwnerCode(treeId: string): string | null {
  const found = getSavedTreesLocally().find((t) => t.id === treeId);
  return found ? found.ownerCode : null;
}

function readLocalCache(): Record<string, CachedTreeBundle> {
  try {
    const raw = localStorage.getItem(LOCAL_TREES_CACHE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, CachedTreeBundle>) : {};
  } catch {
    return {};
  }
}

function writeLocalCache(cache: Record<string, CachedTreeBundle>): void {
  try {
    localStorage.setItem(LOCAL_TREES_CACHE_KEY, JSON.stringify(cache));
  } catch {
    // Ignore quota errors
  }
}

function upsertCachedBundle(bundle: CachedTreeBundle): void {
  const cache = readLocalCache();
  cache[bundle.tree.id] = bundle;
  writeLocalCache(cache);
}

function getCachedBundle(treeId: string): CachedTreeBundle | null {
  const cache = readLocalCache();
  return cache[treeId] || null;
}

// --- Mapping helpers between Supabase public.trees row and Firnote domain model ---

function sanitizeTreeDraft(draft: TreeDraft): TreeDraft {
  return {
    ownerName: (draft.ownerName.trim() || 'Friend').slice(0, FIELD_LIMITS.OWNER_NAME_MAX),
    title: (draft.title.trim() || 'My Winter Fir').slice(0, FIELD_LIMITS.TITLE_MAX),
    greeting: draft.greeting.trim().slice(0, FIELD_LIMITS.GREETING_MAX),
    scene: draft.scene,
    treeColor: draft.treeColor,
    treeStyle: draft.treeStyle,
    lights: draft.lights,
    garland: draft.garland,
    topper: draft.topper,
    skirt: draft.skirt,
    snowEnabled: Boolean(draft.snowEnabled),
    allowAnonymous: Boolean(draft.allowAnonymous),
    ornaments: draft.ornaments
      .filter(
        (t) => typeof t === 'string' && t.length > 0 && t.length <= FIELD_LIMITS.ORNAMENT_TOKEN_MAX
      )
      .slice(0, FIELD_LIMITS.ORNAMENTS_MAX),
    unlockAt: draft.unlockAt.slice(0, FIELD_LIMITS.UNLOCK_AT_MAX),
    isUnlocked: Boolean(draft.isUnlocked),
  };
}

function formatShortDate(iso?: string): string {
  if (!iso) return 'Just now';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Just now';
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function rowToBundle(row: SupabaseTreeRow): CachedTreeBundle {
  const defaults = createDefaultTreeDraft();
  const meta = (row.metadata && typeof row.metadata === 'object'
    ? row.metadata
    : {}) as Partial<TreeMetadataPayload>;

  const tree: TreeRecord = {
    id: row.id,
    ownerName: (row.planted_for || meta.ownerName || 'Friend').slice(0, FIELD_LIMITS.OWNER_NAME_MAX),
    title: (row.title || meta.title || 'My Winter Fir').slice(0, FIELD_LIMITS.TITLE_MAX),
    greeting: (row.message ?? meta.greeting ?? '').slice(0, FIELD_LIMITS.GREETING_MAX),
    scene: (meta.scene || defaults.scene) as TreeRecord['scene'],
    treeColor: (meta.treeColor || defaults.treeColor) as TreeRecord['treeColor'],
    treeStyle: (meta.treeStyle || defaults.treeStyle) as TreeRecord['treeStyle'],
    lights: (meta.lights || defaults.lights) as TreeRecord['lights'],
    garland: (meta.garland || defaults.garland) as TreeRecord['garland'],
    topper: (meta.topper || defaults.topper) as TreeRecord['topper'],
    skirt: (meta.skirt || defaults.skirt) as TreeRecord['skirt'],
    snowEnabled: typeof meta.snowEnabled === 'boolean' ? meta.snowEnabled : defaults.snowEnabled,
    allowAnonymous:
      typeof meta.allowAnonymous === 'boolean' ? meta.allowAnonymous : defaults.allowAnonymous,
    ornaments: Array.isArray(meta.ornaments) ? meta.ornaments : [],
    unlockAt: typeof meta.unlockAt === 'string' ? meta.unlockAt : defaults.unlockAt,
    isUnlocked: Boolean(meta.isUnlocked),
    publicKey: typeof meta.publicKey === 'string' ? meta.publicKey : '',
    encryptedPrivateKey:
      typeof meta.encryptedPrivateKey === 'string' ? meta.encryptedPrivateKey : '',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };

  const gifts: GiftRecord[] = Array.isArray(meta.gifts)
    ? meta.gifts.map((g) => ({
        ...g,
        treeId: row.id,
        createdAtLabel:
          g.createdAtLabel ||
          formatShortDate(typeof g.createdAt === 'string' ? g.createdAt : undefined),
      }))
    : [];

  const giftMessages: Record<string, StoredCiphertextEntry> =
    meta.giftMessages && typeof meta.giftMessages === 'object' ? meta.giftMessages : {};

  const codeHash = typeof meta.codeHash === 'string' ? meta.codeHash : '';

  return { tree, codeHash, gifts, giftMessages };
}

function buildMetadata(bundle: CachedTreeBundle): TreeMetadataPayload {
  return {
    firnoteVersion: 1,
    ownerName: bundle.tree.ownerName,
    title: bundle.tree.title,
    greeting: bundle.tree.greeting,
    scene: bundle.tree.scene,
    treeColor: bundle.tree.treeColor,
    treeStyle: bundle.tree.treeStyle,
    lights: bundle.tree.lights,
    garland: bundle.tree.garland,
    topper: bundle.tree.topper,
    skirt: bundle.tree.skirt,
    snowEnabled: bundle.tree.snowEnabled,
    allowAnonymous: bundle.tree.allowAnonymous,
    ornaments: bundle.tree.ornaments,
    unlockAt: bundle.tree.unlockAt,
    isUnlocked: bundle.tree.isUnlocked,
    publicKey: bundle.tree.publicKey,
    encryptedPrivateKey: bundle.tree.encryptedPrivateKey,
    codeHash: bundle.codeHash,
    gifts: bundle.gifts,
    giftMessages: bundle.giftMessages,
  };
}

async function fetchTreeBundle(treeId: string): Promise<CachedTreeBundle | null> {
  const safeTreeId = sanitizeId(treeId);
  if (!safeTreeId) return null;

  if (isUuid(safeTreeId)) {
    try {
      const { data, error } = await supabase
        .from('trees')
        .select('*')
        .eq('id', safeTreeId)
        .maybeSingle();

      if (!error && data) {
        const bundle = rowToBundle(data as SupabaseTreeRow);
        upsertCachedBundle(bundle);
        return bundle;
      }
    } catch {
      // Fall through to local cache
    }
  }

  return getCachedBundle(safeTreeId);
}

// --- Public API consumed by App.tsx and components ---

export async function createTreeWithCode(draft: TreeDraft): Promise<{
  tree: TreeRecord;
  ownerCode: string;
  privateKey: CryptoKey;
}> {
  const treeId = generateSafeTreeId();
  const ownerCode = generateOwnerCode();
  const clean = sanitizeTreeDraft(draft);
  const { publicKey, encryptedPrivateKey, privateKey } = await generateTreeKeyBundle(ownerCode);
  const codeHash = await computeCodeLookupHash(ownerCode);
  const nowIso = new Date().toISOString();
  const sceneOpt = SCENE_OPTIONS.find((s) => s.id === clean.scene);

  const tree: TreeRecord = {
    id: treeId,
    ...clean,
    publicKey,
    encryptedPrivateKey,
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  const bundle: CachedTreeBundle = {
    tree,
    codeHash,
    gifts: [],
    giftMessages: {},
  };

  // Always cache locally first so creation works even offline
  upsertCachedBundle(bundle);
  saveTreeLocally({
    id: treeId,
    title: tree.title,
    ownerCode,
    savedAt: nowIso,
  });

  try {
    const { data, error } = await supabase
      .from('trees')
      .insert({
        id: treeId,
        owner_id: null,
        owner_email: null,
        planted_for: clean.ownerName,
        title: clean.title,
        message: clean.greeting,
        species: clean.treeStyle,
        location: clean.scene,
        image_url: sceneOpt ? sceneOpt.imageUrl : null,
        is_public: true,
        metadata: buildMetadata(bundle),
        updated_at: nowIso,
      })
      .select('*')
      .single();

    if (!error && data) {
      const savedBundle = rowToBundle(data as SupabaseTreeRow);
      upsertCachedBundle(savedBundle);
      return { tree: savedBundle.tree, ownerCode, privateKey };
    }
  } catch {
    // Supabase unreachable — keep working with localStorage copy
  }

  return { tree, ownerCode, privateKey };
}

export async function ensureCodeIndexEntry(treeId: string, ownerCode: string): Promise<void> {
  const safeTreeId = sanitizeId(treeId);
  if (!safeTreeId || !ownerCode.trim() || !isUuid(safeTreeId)) return;

  const codeHash = await computeCodeLookupHash(ownerCode);
  try {
    const bundle = await fetchTreeBundle(safeTreeId);
    if (!bundle) return;
    if (bundle.codeHash === codeHash) return;

    const updated: CachedTreeBundle = { ...bundle, codeHash };
    upsertCachedBundle(updated);

    await supabase
      .from('trees')
      .update({
        metadata: buildMetadata(updated),
        updated_at: new Date().toISOString(),
      })
      .eq('id', safeTreeId);
  } catch {
    // Non-blocking backfill
  }
}

export async function findTreeIdByOwnerCode(ownerCode: string): Promise<string | null> {
  const codeHash = await computeCodeLookupHash(ownerCode);

  try {
    const { data, error } = await supabase
      .from('trees')
      .select('*')
      .contains('metadata', { codeHash })
      .limit(1);

    if (!error && Array.isArray(data) && data.length > 0) {
      const bundle = rowToBundle(data[0] as SupabaseTreeRow);
      upsertCachedBundle(bundle);
      return bundle.tree.id;
    }
  } catch {
    // Fall back to local cache lookup
  }

  // Fallback for trees saved in this browser
  const targetNormalized = ownerCode.toUpperCase().replace(/[^A-Z0-9]/g, '');
  const localMatch = getSavedTreesLocally().find(
    (item) => item.ownerCode.toUpperCase().replace(/[^A-Z0-9]/g, '') === targetNormalized
  );
  if (localMatch) {
    await ensureCodeIndexEntry(localMatch.id, localMatch.ownerCode);
    return sanitizeId(localMatch.id);
  }

  // Check offline cache by codeHash
  const cache = readLocalCache();
  for (const bundle of Object.values(cache)) {
    if (bundle.codeHash === codeHash) {
      return bundle.tree.id;
    }
  }

  return null;
}

export async function updateTree(treeId: string, draft: TreeDraft): Promise<void> {
  const safeTreeId = sanitizeId(treeId);
  const clean = sanitizeTreeDraft(draft);
  const nowIso = new Date().toISOString();
  const sceneOpt = SCENE_OPTIONS.find((s) => s.id === clean.scene);

  const existing = (await fetchTreeBundle(safeTreeId)) || getCachedBundle(safeTreeId);
  if (!existing) return;

  const updated: CachedTreeBundle = {
    ...existing,
    tree: {
      ...existing.tree,
      ...clean,
      updatedAt: nowIso,
    },
  };

  upsertCachedBundle(updated);

  const existingCode = getSavedOwnerCode(safeTreeId);
  if (existingCode) {
    saveTreeLocally({
      id: safeTreeId,
      title: clean.title,
      ownerCode: existingCode,
      savedAt: nowIso,
    });
  }

  if (!isUuid(safeTreeId)) return;

  try {
    await supabase
      .from('trees')
      .update({
        planted_for: clean.ownerName,
        title: clean.title,
        message: clean.greeting,
        species: clean.treeStyle,
        location: clean.scene,
        image_url: sceneOpt ? sceneOpt.imageUrl : null,
        metadata: buildMetadata(updated),
        updated_at: nowIso,
      })
      .eq('id', safeTreeId);
  } catch {
    // Offline fallback already saved locally
  }
}

export async function setTreeUnlockState(treeId: string, isUnlocked: boolean): Promise<void> {
  const safeTreeId = sanitizeId(treeId);
  const nowIso = new Date().toISOString();
  const existing = (await fetchTreeBundle(safeTreeId)) || getCachedBundle(safeTreeId);
  if (!existing) return;

  const updated: CachedTreeBundle = {
    ...existing,
    tree: {
      ...existing.tree,
      isUnlocked: Boolean(isUnlocked),
      updatedAt: nowIso,
    },
  };

  upsertCachedBundle(updated);

  if (!isUuid(safeTreeId)) return;

  try {
    await supabase
      .from('trees')
      .update({
        metadata: buildMetadata(updated),
        updated_at: nowIso,
      })
      .eq('id', safeTreeId);
  } catch {
    // Offline fallback already saved locally
  }
}

export async function getTreeById(treeId: string): Promise<TreeRecord | null> {
  const bundle = await fetchTreeBundle(treeId);
  return bundle ? bundle.tree : null;
}

export async function getGiftCountForTree(treeId: string): Promise<number> {
  const bundle = await fetchTreeBundle(treeId);
  return bundle ? bundle.gifts.length : 0;
}

export async function listTreeGifts(treeId: string): Promise<GiftRecord[]> {
  const bundle = await fetchTreeBundle(treeId);
  if (!bundle) return [];
  return [...bundle.gifts].sort((a, b) => {
    const tA = typeof a.createdAt === 'string' ? Date.parse(a.createdAt) : 0;
    const tB = typeof b.createdAt === 'string' ? Date.parse(b.createdAt) : 0;
    return tB - tA;
  });
}

export function subscribeToTreeGifts(
  treeId: string,
  onUpdate: (gifts: GiftRecord[]) => void
): () => void {
  const safeTreeId = sanitizeId(treeId);
  if (!safeTreeId) return () => {};

  let active = true;
  let lastSignature = '';

  const emitIfChanged = (gifts: GiftRecord[]) => {
    if (!active) return;
    const sorted = [...gifts].sort((a, b) => {
      const tA = typeof a.createdAt === 'string' ? Date.parse(a.createdAt) : 0;
      const tB = typeof b.createdAt === 'string' ? Date.parse(b.createdAt) : 0;
      return tB - tA;
    });
    const sig = sorted.map((g) => `${g.id}:${g.isOpened ? 1 : 0}`).join('|');
    if (sig !== lastSignature) {
      lastSignature = sig;
      onUpdate(sorted);
    }
  };

  const refresh = async () => {
    if (!active) return;
    const bundle = await fetchTreeBundle(safeTreeId);
    if (bundle) emitIfChanged(bundle.gifts);
  };

  // Emit immediately from latest Supabase/cache state
  refresh();

  // Supabase Realtime channel on both public.trees updates and public.dedications changes
  const channel = isUuid(safeTreeId)
    ? supabase
        .channel(`firnote-tree-${safeTreeId}`)
        .on(
          'postgres_changes',
          {
            event: 'UPDATE',
            schema: 'public',
            table: 'trees',
            filter: `id=eq.${safeTreeId}`,
          },
          (payload) => {
            if (payload.new && typeof payload.new === 'object') {
              const bundle = rowToBundle(payload.new as SupabaseTreeRow);
              upsertCachedBundle(bundle);
              emitIfChanged(bundle.gifts);
            } else {
              refresh();
            }
          }
        )
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'dedications',
            filter: `tree_id=eq.${safeTreeId}`,
          },
          () => {
            refresh();
          }
        )
        .subscribe()
    : null;

  // Polling fallback for mobile networks or if Realtime publication isn't enabled
  const pollTimer = window.setInterval(refresh, 15000);

  return () => {
    active = false;
    window.clearInterval(pollTimer);
    if (channel) {
      supabase.removeChannel(channel).catch(() => {});
    }
  };
}

export interface NewGiftPayload {
  senderLabel: string;
  isAnonymous: boolean;
  boxStyle: BoxStyleId;
  ribbonStyle: RibbonStyleId;
  pattern: PaperPatternId;
  tagShape: TagShapeId;
  message: string;
  wishWord: string;
}

export async function dropGiftAtomically(
  tree: TreeRecord,
  payload: NewGiftPayload
): Promise<{ gift: GiftRecord; decryptedMessage: GiftMessageRecord }> {
  const safeTreeId = sanitizeId(tree.id);
  const giftId = generateSafeGiftId();
  const cleanSender = payload.isAnonymous
    ? 'Secret Friend'
    : (payload.senderLabel.trim() || 'Friend').slice(0, FIELD_LIMITS.SENDER_LABEL_MAX);
  const cleanMessage = payload.message.trim().slice(0, FIELD_LIMITS.MESSAGE_MAX);
  const cleanWish = payload.wishWord.trim().slice(0, FIELD_LIMITS.WISH_WORD_MAX);

  if (!cleanMessage) {
    throw new Error('Please write a short holiday message before sealing your gift.');
  }

  // Encrypt the secret letter with the tree's RSA-OAEP public key before saving
  const ciphertext = await encryptLetter(tree.publicKey, {
    senderName: cleanSender,
    wishWord: cleanWish,
    message: cleanMessage,
  });

  const nowIso = new Date().toISOString();
  const newGift: GiftRecord = {
    id: giftId,
    treeId: safeTreeId,
    senderLabel: cleanSender,
    isAnonymous: Boolean(payload.isAnonymous),
    boxStyle: payload.boxStyle,
    ribbonStyle: payload.ribbonStyle,
    pattern: payload.pattern,
    tagShape: payload.tagShape,
    isOpened: false,
    createdAt: nowIso,
    createdAtLabel: 'Just now',
  };

  const storedMsg: StoredCiphertextEntry = {
    id: giftId,
    treeId: safeTreeId,
    giftId,
    ciphertext,
    createdAt: nowIso,
  };

  const existing = (await fetchTreeBundle(safeTreeId)) ||
    getCachedBundle(safeTreeId) || {
      tree,
      codeHash: '',
      gifts: [],
      giftMessages: {},
    };

  const updated: CachedTreeBundle = {
    ...existing,
    gifts: [newGift, ...existing.gifts.filter((g) => g.id !== giftId)],
    giftMessages: {
      ...existing.giftMessages,
      [giftId]: storedMsg,
    },
  };

  upsertCachedBundle(updated);

  if (isUuid(safeTreeId)) {
    try {
      await supabase
        .from('trees')
        .update({
          metadata: buildMetadata(updated),
          updated_at: nowIso,
        })
        .eq('id', safeTreeId);
    } catch {
      // Saved in localStorage fallback
    }

    // Best-effort insert into public.dedications (keeps private note sealed/encrypted)
    try {
      await supabase.from('dedications').insert({
        id: giftId,
        tree_id: safeTreeId,
        author_id: null,
        author_name: cleanSender,
        message: cleanWish
          ? `[Sealed Gift] ${cleanWish}`
          : '[Sealed Gift — Unlock with owner code]',
      });
    } catch {
      // Non-blocking if dedications insert fails
    }
  }

  return {
    gift: newGift,
    decryptedMessage: {
      id: giftId,
      treeId: safeTreeId,
      giftId,
      senderName: cleanSender,
      message: cleanMessage,
      wishWord: cleanWish,
    },
  };
}

export async function decryptGiftMessageById(
  treeId: string,
  giftId: string,
  privateKey: CryptoKey
): Promise<GiftMessageRecord | null> {
  const bundle = await fetchTreeBundle(treeId);
  const entry = bundle?.giftMessages[giftId];
  if (!entry?.ciphertext) return null;

  const plain = await decryptLetter(privateKey, entry.ciphertext);
  return {
    id: giftId,
    treeId: sanitizeId(treeId),
    giftId: sanitizeId(giftId),
    senderName: plain.senderName,
    wishWord: plain.wishWord,
    message: plain.message,
  };
}

export async function listAndDecryptOwnerMessages(
  treeId: string,
  privateKey: CryptoKey
): Promise<Record<string, GiftMessageRecord>> {
  const bundle = await fetchTreeBundle(treeId);
  const out: Record<string, GiftMessageRecord> = {};
  if (!bundle) return out;

  await Promise.all(
    Object.values(bundle.giftMessages).map(async (entry) => {
      if (!entry?.ciphertext) return;
      try {
        const plain = await decryptLetter(privateKey, entry.ciphertext);
        out[entry.giftId] = {
          id: entry.id,
          treeId: sanitizeId(treeId),
          giftId: entry.giftId,
          senderName: plain.senderName,
          wishWord: plain.wishWord,
          message: plain.message,
        };
      } catch {
        // Skip unreadable entries
      }
    })
  );

  return out;
}

export async function markGiftOpened(treeId: string, giftId: string): Promise<void> {
  const safeTreeId = sanitizeId(treeId);
  const existing = (await fetchTreeBundle(safeTreeId)) || getCachedBundle(safeTreeId);
  if (!existing) return;

  const updated: CachedTreeBundle = {
    ...existing,
    gifts: existing.gifts.map((g) => (g.id === giftId ? { ...g, isOpened: true } : g)),
  };

  upsertCachedBundle(updated);

  if (!isUuid(safeTreeId)) return;

  try {
    await supabase
      .from('trees')
      .update({
        metadata: buildMetadata(updated),
        updated_at: new Date().toISOString(),
      })
      .eq('id', safeTreeId);
  } catch {
    // Offline fallback already saved
  }
}

export async function deleteGiftAndMessage(treeId: string, giftId: string): Promise<void> {
  const safeTreeId = sanitizeId(treeId);
  const existing = (await fetchTreeBundle(safeTreeId)) || getCachedBundle(safeTreeId);
  if (!existing) return;

  const nextMessages = { ...existing.giftMessages };
  delete nextMessages[giftId];

  const updated: CachedTreeBundle = {
    ...existing,
    gifts: existing.gifts.filter((g) => g.id !== giftId),
    giftMessages: nextMessages,
  };

  upsertCachedBundle(updated);

  if (!isUuid(safeTreeId)) return;

  try {
    await supabase
      .from('trees')
      .update({
        metadata: buildMetadata(updated),
        updated_at: new Date().toISOString(),
      })
      .eq('id', safeTreeId);
  } catch {
    // Offline fallback already saved
  }

  try {
    await supabase.from('dedications').delete().eq('id', giftId);
  } catch {
    // Non-blocking cleanup
  }
}
