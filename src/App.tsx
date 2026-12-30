/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { Heart, Menu, X } from 'lucide-react';
import { testConnection } from './lib/supabase';
import { unlockPrivateKeyWithCode } from './lib/crypto';
import { playGiftDropChime, startMusicBox, stopMusicBox } from './lib/audio';
import {
  createTreeWithCode,
  decryptGiftMessageById,
  deleteGiftAndMessage,
  dropGiftAtomically,
  ensureCodeIndexEntry,
  findTreeIdByOwnerCode,
  getGiftCountForTree,
  getSavedOwnerCode,
  getSavedTreesLocally,
  getTreeById,
  listAndDecryptOwnerMessages,
  listTreeGifts,
  markGiftOpened,
  NewGiftPayload,
  removeSavedTreeLocally,
  saveTreeLocally,
  setTreeUnlockState,
  subscribeToTreeGifts,
  updateTree,
} from './lib/treeService';
import {
  createDefaultTreeDraft,
  GiftMessageRecord,
  GiftRecord,
  isTreeCurrentlyUnlocked,
  parseTreeIdFromLocation,
  SavedTreeRef,
  TreeDraft,
  TreeRecord,
} from './types/tree';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LandingView } from './components/LandingView';
import { TreeBuilderView } from './components/TreeBuilderView';
import { TreeRoomView } from './components/TreeRoomView';
import { MyTreesView } from './components/MyTreesView';
import { LeaveGiftModal } from './components/LeaveGiftModal';
import { UnwrapGiftModal } from './components/UnwrapGiftModal';
import { ShareModal } from './components/ShareModal';
import { LettersDrawer } from './components/LettersDrawer';
import { CodeSavedModal } from './components/CodeSavedModal';
import { EnterCodeModal } from './components/EnterCodeModal';
import { PWAInstallButton } from './components/PWAInstallButton';

type ViewMode = 'landing' | 'tree' | 'builder' | 'my-trees';

function setUrlTreeParam(treeId: string | null) {
  try {
    const nextHash = treeId ? `#/tree/${encodeURIComponent(treeId)}` : '';
    const base = window.location.pathname + window.location.search.replace(/([?&])tree=[^&]*&?/, '$1').replace(/[?&]$/, '');
    window.history.replaceState({}, '', base + nextHash);
  } catch {
    // Ignore history API restrictions in embedded frames
  }
}

function FirnoteApp() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [view, setView] = useState<ViewMode>(() =>
    parseTreeIdFromLocation() ? 'tree' : 'landing'
  );
  const [toast, setToast] = useState<string | null>(null);

  // Browser-saved trees (zero login)
  const [savedRefs, setSavedRefs] = useState<SavedTreeRef[]>(() => getSavedTreesLocally());
  const [treesById, setTreesById] = useState<Record<string, TreeRecord>>({});
  const [giftCounts, setGiftCounts] = useState<Record<string, number>>({});
  const [loadingMyTrees, setLoadingMyTrees] = useState(false);

  // Active live tree room state
  const [activeTree, setActiveTree] = useState<TreeRecord | null>(null);
  const [activeOwnerCode, setActiveOwnerCode] = useState<string | null>(null);
  const [activePrivateKey, setActivePrivateKey] = useState<CryptoKey | null>(null);
  const [activeGifts, setActiveGifts] = useState<GiftRecord[]>([]);
  const [activeMessages, setActiveMessages] = useState<Record<string, GiftMessageRecord>>({});
  const [loadingTree, setLoadingTree] = useState(false);
  const [treeNotFound, setTreeNotFound] = useState(false);

  // Builder state
  const [builderDraft, setBuilderDraft] = useState<TreeDraft>(() => createDefaultTreeDraft());
  const [editingTreeId, setEditingTreeId] = useState<string | null>(null);
  const [savingTree, setSavingTree] = useState(false);

  // Modal & drawer state
  const [showLeaveGift, setShowLeaveGift] = useState(false);
  const [selectedGift, setSelectedGift] = useState<GiftRecord | null>(null);
  const [loadingMessage, setLoadingMessage] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [shareTarget, setShareTarget] = useState<{ tree: TreeRecord; code: string | null } | null>(null);
  const [showLettersDrawer, setShowLettersDrawer] = useState(false);
  const [createdReceipt, setCreatedReceipt] = useState<{ tree: TreeRecord; code: string } | null>(null);
  const [ownerCodeModalMode, setOwnerCodeModalMode] = useState<'global' | 'current-tree' | null>(null);
  const [justLeftGift, setJustLeftGift] = useState(false);
  const [musicOn, setMusicOn] = useState(false);
  const knownGiftIdsRef = useRef<Set<string>>(new Set());

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3200);
  }, []);

  useEffect(() => {
    testConnection();
    // Backfill lookup codes for any trees created before /codeIndex existed
    getSavedTreesLocally().forEach((ref) => {
      ensureCodeIndexEntry(ref.id, ref.ownerCode);
    });
    return () => {
      stopMusicBox();
    };
  }, []);

  const handleToggleMusic = useCallback(() => {
    setMusicOn((prev) => {
      if (prev) {
        stopMusicBox();
        return false;
      }
      const started = startMusicBox();
      if (!started) {
        showToast('Audio is unavailable in this browser.');
        return false;
      }
      showToast('Holiday music box playing.');
      return true;
    });
  }, [showToast]);

  // Global Escape handler for simple modals
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (showLeaveGift) setShowLeaveGift(false);
      else if (showShareModal) setShowShareModal(false);
      else if (ownerCodeModalMode) setOwnerCodeModalMode(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showLeaveGift, showShareModal, ownerCodeModalMode]);

  // Live gift updates when viewing a tree room so friends' gifts pop in instantly
  useEffect(() => {
    if (view !== 'tree' || !activeTree?.id) return;
    const treeId = activeTree.id;
    let firstSnapshot = true;
    knownGiftIdsRef.current = new Set();

    const unsubscribe = subscribeToTreeGifts(treeId, (incoming) => {
      if (firstSnapshot) {
        firstSnapshot = false;
        incoming.forEach((g) => knownGiftIdsRef.current.add(g.id));
        setActiveGifts(incoming);
        return;
      }

      const brandNew = incoming.filter((g) => !knownGiftIdsRef.current.has(g.id));
      incoming.forEach((g) => knownGiftIdsRef.current.add(g.id));
      setActiveGifts(incoming);

      if (brandNew.length > 0) {
        playGiftDropChime();
        showToast(
          brandNew.length === 1
            ? `A new gift from ${brandNew[0].senderLabel} just arrived!`
            : `${brandNew.length} new gifts just arrived under the tree!`
        );
        if (activePrivateKey) {
          brandNew.forEach(async (g) => {
            try {
              const msg = await decryptGiftMessageById(treeId, g.id, activePrivateKey);
              if (msg) {
                setActiveMessages((prev) => ({ ...prev, [g.id]: msg }));
              }
            } catch {
              // Ignore individual decryption errors
            }
          });
        }
      }
    });

    return () => unsubscribe();
  }, [view, activeTree?.id, activePrivateKey, showToast]);

  const loadTreeRoom = useCallback(
    async (treeId: string, providedCode?: string | null) => {
      setLoadingTree(true);
      setTreeNotFound(false);
      setActivePrivateKey(null);
      setActiveOwnerCode(null);
      setActiveMessages({});
      setJustLeftGift(false);
      try {
        const tree = await getTreeById(treeId);
        if (!tree) {
          setActiveTree(null);
          setActiveGifts([]);
          setTreeNotFound(true);
          return;
        }
        setActiveTree(tree);
        const gifts = await listTreeGifts(tree.id);
        setActiveGifts(gifts);

        // Automatically unlock if user already saved this tree's secret code locally (or passed it)
        const candidateCode = providedCode || getSavedOwnerCode(tree.id);
        if (candidateCode && tree.encryptedPrivateKey) {
          try {
            const privKey = await unlockPrivateKeyWithCode(candidateCode, tree.encryptedPrivateKey);
            setActivePrivateKey(privKey);
            setActiveOwnerCode(candidateCode);
            saveTreeLocally({
              id: tree.id,
              title: tree.title,
              ownerCode: candidateCode,
              savedAt: new Date().toISOString(),
            });
            ensureCodeIndexEntry(tree.id, candidateCode);
            setSavedRefs(getSavedTreesLocally());
            const decrypted = await listAndDecryptOwnerMessages(tree.id, privKey);
            setActiveMessages(decrypted);
          } catch {
            // Invalid provided code -> stay in guest view; notify caller when explicit
            if (providedCode) {
              throw new Error('Incorrect secret owner code. Opening tree as visitor.');
            }
          }
        }
      } catch (err) {
        if (err instanceof Error && err.message.includes('Incorrect secret owner code')) {
          showToast(err.message);
        } else {
          showToast('Could not load this tree right now.');
        }
      } finally {
        setLoadingTree(false);
      }
    },
    [showToast]
  );

  // Deep link load on initial visit & hashchange navigation (for GitHub Pages hash links)
  useEffect(() => {
    const initialId = parseTreeIdFromLocation();
    if (initialId && view === 'tree' && (!activeTree || activeTree.id !== initialId)) {
      loadTreeRoom(initialId);
    }
  }, [view, activeTree, loadTreeRoom]);

  useEffect(() => {
    const onHashChange = () => {
      const nextId = parseTreeIdFromLocation();
      if (nextId) {
        setView('tree');
        if (!activeTree || activeTree.id !== nextId) {
          loadTreeRoom(nextId);
        }
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [activeTree, loadTreeRoom]);

  // Refresh saved trees metadata when visiting My Trees
  const refreshMyTrees = useCallback(async () => {
    const refs = getSavedTreesLocally();
    setSavedRefs(refs);
    if (refs.length === 0) return;
    setLoadingMyTrees(true);
    try {
      const entries = await Promise.all(
        refs.map(async (r) => {
          ensureCodeIndexEntry(r.id, r.ownerCode);
          const [tree, count] = await Promise.all([
            getTreeById(r.id).catch(() => null),
            getGiftCountForTree(r.id).catch(() => 0),
          ]);
          return { id: r.id, tree, count };
        })
      );
      const tMap: Record<string, TreeRecord> = {};
      const cMap: Record<string, number> = {};
      entries.forEach(({ id, tree, count }) => {
        if (tree) tMap[id] = tree;
        cMap[id] = count;
      });
      setTreesById(tMap);
      setGiftCounts(cMap);
    } finally {
      setLoadingMyTrees(false);
    }
  }, []);

  useEffect(() => {
    if (view === 'my-trees') {
      refreshMyTrees();
    }
  }, [view, refreshMyTrees]);

  // Navigation helpers
  const goHome = () => {
    setView('landing');
    setUrlTreeParam(null);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goHowItWorks = () => {
    setView('landing');
    setUrlTreeParam(null);
    setMobileMenuOpen(false);
    window.setTimeout(() => {
      document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  };

  const goMyTrees = () => {
    setView('my-trees');
    setUrlTreeParam(null);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const startCreateTree = () => {
    setEditingTreeId(null);
    setBuilderDraft(createDefaultTreeDraft());
    setView('builder');
    setUrlTreeParam(null);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const startEditTree = (tree: TreeRecord, ownerCode?: string | null) => {
    setActiveTree(tree);
    if (ownerCode) setActiveOwnerCode(ownerCode);
    setEditingTreeId(tree.id);
    setBuilderDraft({
      ownerName: tree.ownerName,
      title: tree.title,
      greeting: tree.greeting,
      scene: tree.scene,
      treeColor: tree.treeColor,
      treeStyle: tree.treeStyle,
      lights: tree.lights,
      garland: tree.garland,
      topper: tree.topper,
      skirt: tree.skirt,
      snowEnabled: tree.snowEnabled,
      allowAnonymous: tree.allowAnonymous,
      ornaments: [...tree.ornaments],
      unlockAt: tree.unlockAt,
      isUnlocked: tree.isUnlocked,
    });
    setView('builder');
    setMobileMenuOpen(false);
  };

  const handleOpenTree = (tree: TreeRecord, ownerCode?: string) => {
    setActiveTree(tree);
    setUrlTreeParam(tree.id);
    setView('tree');
    setSelectedGift(null);
    setShowLettersDrawer(false);
    loadTreeRoom(tree.id, ownerCode);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveTree = async (draft: TreeDraft) => {
    setSavingTree(true);
    try {
      if (editingTreeId && activeTree) {
        await updateTree(editingTreeId, draft);
        const updated: TreeRecord = {
          ...activeTree,
          ...draft,
        };
        setActiveTree(updated);
        setSavedRefs(getSavedTreesLocally());
        setUrlTreeParam(updated.id);
        setView('tree');
        showToast('Tree updated.');
      } else {
        const { tree, ownerCode, privateKey } = await createTreeWithCode(draft);
        setSavedRefs(getSavedTreesLocally());
        setActiveTree(tree);
        setActiveOwnerCode(ownerCode);
        setActivePrivateKey(privateKey);
        setActiveGifts([]);
        setActiveMessages({});
        setUrlTreeParam(tree.id);
        setView('tree');
        setCreatedReceipt({ tree, code: ownerCode });
      }
    } finally {
      setSavingTree(false);
    }
  };

  const handleForgetTree = (treeId: string) => {
    removeSavedTreeLocally(treeId);
    setSavedRefs(getSavedTreesLocally());
    showToast('Removed from this browser.');
  };

  const handleGlobalOpenByCode = async (ownerCode: string) => {
    const treeId = await findTreeIdByOwnerCode(ownerCode);
    if (!treeId) {
      throw new Error('No tree matched that secret owner code. Check the characters and try again.');
    }
    const found = await getTreeById(treeId);
    if (!found) {
      throw new Error('No tree matched that secret owner code.');
    }
    const privKey = await unlockPrivateKeyWithCode(ownerCode, found.encryptedPrivateKey);
    setActiveTree(found);
    setActivePrivateKey(privKey);
    setActiveOwnerCode(ownerCode);
    saveTreeLocally({
      id: found.id,
      title: found.title,
      ownerCode,
      savedAt: new Date().toISOString(),
    });
    setSavedRefs(getSavedTreesLocally());
    const [gifts, decrypted] = await Promise.all([
      listTreeGifts(found.id),
      listAndDecryptOwnerMessages(found.id, privKey),
    ]);
    setActiveGifts(gifts);
    setActiveMessages(decrypted);
    setUrlTreeParam(found.id);
    setOwnerCodeModalMode(null);
    setSelectedGift(null);
    setShowLettersDrawer(false);
    setView('tree');
    showToast('Private tree opened with your secret code.');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUnlockOwnerCode = async (ownerCode: string) => {
    if (!activeTree) return;
    const privKey = await unlockPrivateKeyWithCode(ownerCode, activeTree.encryptedPrivateKey);
    setActivePrivateKey(privKey);
    setActiveOwnerCode(ownerCode);
    saveTreeLocally({
      id: activeTree.id,
      title: activeTree.title,
      ownerCode,
      savedAt: new Date().toISOString(),
    });
    setSavedRefs(getSavedTreesLocally());
    const decrypted = await listAndDecryptOwnerMessages(activeTree.id, privKey);
    setActiveMessages(decrypted);
    setOwnerCodeModalMode(null);
    showToast('Private tree unlocked with your secret code.');
  };

  const handleToggleUnlock = async () => {
    if (!activeTree || !activePrivateKey) return;
    const next = !activeTree.isUnlocked;
    try {
      await setTreeUnlockState(activeTree.id, next);
      setActiveTree((prev) => (prev ? { ...prev, isUnlocked: next } : prev));
      showToast(next ? 'Gifts are now unlocked for unwrapping.' : 'Gifts are sealed again.');
    } catch {
      showToast('Could not update unlock setting.');
    }
  };

  const handleDropGift = async (payload: NewGiftPayload) => {
    if (!activeTree) return;
    const { gift, decryptedMessage } = await dropGiftAtomically(activeTree, payload);
    knownGiftIdsRef.current.add(gift.id);
    setActiveGifts((prev) => [gift, ...prev.filter((g) => g.id !== gift.id)]);
    if (activePrivateKey) {
      setActiveMessages((prev) => ({ ...prev, [gift.id]: decryptedMessage }));
    }
    setShowLeaveGift(false);
    setJustLeftGift(true);
    playGiftDropChime();
    showToast(`Encrypted gift sealed under ${activeTree.title}.`);
  };

  const isOwnerUnlocked = Boolean(activeTree && activePrivateKey);
  const canOpenCurrent = Boolean(
    activeTree && isOwnerUnlocked && isTreeCurrentlyUnlocked(activeTree)
  );

  const handleSelectGift = async (gift: GiftRecord) => {
    setSelectedGift(gift);
    setShowLettersDrawer(false);
    if (isOwnerUnlocked && activeTree && activePrivateKey && !activeMessages[gift.id]) {
      setLoadingMessage(true);
      try {
        const msg = await decryptGiftMessageById(activeTree.id, gift.id, activePrivateKey);
        if (msg) {
          setActiveMessages((prev) => ({ ...prev, [gift.id]: msg }));
        }
      } catch {
        // Fallback inside modal
      } finally {
        setLoadingMessage(false);
      }
    }
  };

  const handleMarkOpened = async (giftId: string) => {
    if (!activeTree || !isOwnerUnlocked) return;
    try {
      await markGiftOpened(activeTree.id, giftId);
      setActiveGifts((prev) => prev.map((g) => (g.id === giftId ? { ...g, isOpened: true } : g)));
      setSelectedGift((prev) => (prev && prev.id === giftId ? { ...prev, isOpened: true } : prev));
    } catch {
      showToast('Could not save opened state.');
    }
  };

  const handleDeleteGift = async (giftId: string) => {
    if (!activeTree || !isOwnerUnlocked) return;
    try {
      await deleteGiftAndMessage(activeTree.id, giftId);
      setActiveGifts((prev) => prev.filter((g) => g.id !== giftId));
      setSelectedGift(null);
      showToast('Gift removed.');
    } catch {
      showToast('Could not remove gift.');
    }
  };

  const selectedIndex = selectedGift
    ? activeGifts.findIndex((g) => g.id === selectedGift.id)
    : -1;

  const formatUnlockLabel = (iso: string) => {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return 'Holiday Morning';
    return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  };

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#0B1713] text-[#F5EFE4] overflow-x-clip">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 pt-[env(safe-area-inset-top)] border-b border-white/10 bg-[#0B1713]/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto h-16 px-4 sm:px-6 flex items-center justify-between gap-3 sm:gap-8">
          <button
            type="button"
            onClick={goHome}
            className="font-display text-2xl font-semibold tracking-tight text-[#FAF6EE] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Firnote
          </button>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#C9C1B2]">
            <button
              type="button"
              onClick={goHome}
              className={`hover:text-[#FAF6EE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A857]/60 focus-visible:rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                view === 'landing' ? 'text-[#FAF6EE] underline underline-offset-8 decoration-[#D4A857]' : ''
              }`}
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => setOwnerCodeModalMode('global')}
              className="hover:text-[#FAF6EE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A857]/60 focus-visible:rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Open with Code
            </button>
            <button
              type="button"
              onClick={goMyTrees}
              className={`hover:text-[#FAF6EE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A857]/60 focus-visible:rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                view === 'my-trees' ? 'text-[#FAF6EE] underline underline-offset-8 decoration-[#D4A857]' : ''
              }`}
            >
              My Trees
            </button>
            <button
              type="button"
              onClick={goHowItWorks}
              className="hover:text-[#FAF6EE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A857]/60 focus-visible:rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              How It Works
            </button>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={startCreateTree}
              className="px-4 py-2 rounded-lg bg-[#D4A857] text-[#141A16] font-semibold text-xs sm:text-sm hover:bg-[#E1BA6F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Create Tree
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="md:hidden min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-[#FAF6EE] hover:bg-white/10 cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-b border-white/10 bg-[#0E1E18] px-5 py-3 flex flex-col gap-1">
            <button type="button" onClick={goHome} className="text-left py-2.5 text-sm text-[#FAF6EE] cursor-pointer">
              Home
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setOwnerCodeModalMode('global');
              }}
              className="text-left py-2.5 text-sm text-[#FAF6EE] cursor-pointer"
            >
              Open with Code
            </button>
            <button type="button" onClick={goMyTrees} className="text-left py-2.5 text-sm text-[#FAF6EE] cursor-pointer">
              My Trees
            </button>
            <button type="button" onClick={goHowItWorks} className="text-left py-2.5 text-sm text-[#FAF6EE] cursor-pointer">
              How It Works
            </button>
            <div className="pt-1 border-t border-white/10 mt-1">
              <PWAInstallButton variant="menu" />
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        {view === 'landing' && (
          <LandingView
            onCreateTree={startCreateTree}
            onOpenWithCode={() => setOwnerCodeModalMode('global')}
            onOpenMyTrees={goMyTrees}
            savedCount={savedRefs.length}
          />
        )}

        {view === 'builder' && (
          <TreeBuilderView
            initialDraft={builderDraft}
            isEditing={Boolean(editingTreeId)}
            saving={savingTree}
            onCancel={() => (editingTreeId && activeTree ? setView('tree') : goHome())}
            onSave={handleSaveTree}
          />
        )}

        {view === 'my-trees' && (
          <MyTreesView
            savedRefs={savedRefs}
            treesById={treesById}
            giftCounts={giftCounts}
            loading={loadingMyTrees}
            onCreateTree={startCreateTree}
            onOpenWithCode={() => setOwnerCodeModalMode('global')}
            onOpenTree={handleOpenTree}
            onEditTree={startEditTree}
            onShareTree={(t, code) => {
              setShareTarget({ tree: t, code });
              setShowShareModal(true);
            }}
            onForgetTree={handleForgetTree}
          />
        )}

        {view === 'tree' &&
          (loadingTree ? (
            <div className="max-w-4xl mx-auto px-6 py-24 text-center text-sm text-[#C6BCAE]">
              Lighting the tree...
            </div>
          ) : treeNotFound || !activeTree ? (
            <div className="max-w-md mx-auto px-6 py-24 text-center">
              <h1 className="font-display text-3xl font-semibold text-[#FAF6EE] mb-3">
                Tree not found
              </h1>
              <p className="text-sm text-[#C6BCAE] mb-7 leading-relaxed">
                This tree link may be mistyped or unavailable. You can make a new tree or open yours
                with your secret code.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={startCreateTree}
                  className="px-5 py-2.5 rounded-lg bg-[#D4A857] text-[#141A16] font-semibold text-sm hover:bg-[#E1BA6F] transition-colors cursor-pointer"
                >
                  Make my tree
                </button>
                <button
                  type="button"
                  onClick={() => setOwnerCodeModalMode('global')}
                  className="px-5 py-2.5 rounded-lg border border-white/15 text-[#FAF6EE] text-sm font-medium hover:bg-white/10 transition-colors cursor-pointer"
                >
                  Open with Code
                </button>
              </div>
            </div>
          ) : (
            <TreeRoomView
              tree={activeTree}
              gifts={activeGifts}
              isOwnerUnlocked={isOwnerUnlocked}
              justLeftGift={justLeftGift}
              musicOn={musicOn}
              onToggleMusic={handleToggleMusic}
              onLeaveGift={() => setShowLeaveGift(true)}
              onSelectGift={handleSelectGift}
              onOpenLetters={() => setShowLettersDrawer(true)}
              onEditTree={() => startEditTree(activeTree, activeOwnerCode)}
              onShareTree={() => {
                setShareTarget({ tree: activeTree, code: activeOwnerCode });
                setShowShareModal(true);
              }}
              onToggleUnlock={handleToggleUnlock}
              onEnterOwnerCode={() => setOwnerCodeModalMode('current-tree')}
              onCreateOwnTree={startCreateTree}
            />
          ))}
      </main>

      <footer className="border-t border-white/10 pt-8 pb-[max(2rem,env(safe-area-inset-bottom))] px-4 sm:px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#A89F90] text-center sm:text-left">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-2.5 gap-y-1">
            <span className="font-display text-base text-[#EAE2D3]">Firnote</span>
            <span aria-hidden="true">·</span>
            <span>Virtual Christmas trees with secret-code keepsake letters</span>
          </div>

          <p className="inline-flex items-center gap-1.5 text-sm font-display text-[#EAE2D3]">
            <span>Made by Steven with all Love</span>
            <Heart
              className="w-4 h-4 text-[#B93836] fill-[#B93836] shrink-0"
              aria-label="love"
            />
          </p>

          <div className="flex flex-wrap items-center justify-center gap-5">
            <PWAInstallButton />
            <button
              type="button"
              onClick={() => setOwnerCodeModalMode('global')}
              className="hover:text-[#FAF6EE] transition-colors cursor-pointer"
            >
              Open with Code
            </button>
            <button
              type="button"
              onClick={goMyTrees}
              className="hover:text-[#FAF6EE] transition-colors cursor-pointer"
            >
              My Trees
            </button>
          </div>
        </div>
      </footer>

      {/* Modals & Drawers */}
      {createdReceipt && (
        <CodeSavedModal
          tree={createdReceipt.tree}
          ownerCode={createdReceipt.code}
          onContinue={() => setCreatedReceipt(null)}
        />
      )}

      {ownerCodeModalMode && (
        <EnterCodeModal
          title={
            ownerCodeModalMode === 'current-tree' && activeTree
              ? `Unlock ${activeTree.title}`
              : 'Open Private Tree'
          }
          subtitle={
            ownerCodeModalMode === 'current-tree'
              ? 'Enter your private owner code to read secret letters, unlock gifts early, or edit this tree.'
              : 'Enter your secret owner code (not the link) to open your tree directly and read sealed letters.'
          }
          submitLabel={ownerCodeModalMode === 'current-tree' ? 'Unlock Tree' : 'Open with Code'}
          onClose={() => setOwnerCodeModalMode(null)}
          onSubmitOwnerCode={
            ownerCodeModalMode === 'current-tree' ? handleUnlockOwnerCode : handleGlobalOpenByCode
          }
        />
      )}

      {showLeaveGift && activeTree && (
        <LeaveGiftModal
          tree={activeTree}
          onClose={() => setShowLeaveGift(false)}
          onSubmit={handleDropGift}
        />
      )}

      {selectedGift && activeTree && (
        <UnwrapGiftModal
          gift={selectedGift}
          message={activeMessages[selectedGift.id] || null}
          canOpen={canOpenCurrent}
          isOwner={isOwnerUnlocked}
          unlockLabel={formatUnlockLabel(activeTree.unlockAt)}
          loadingMessage={loadingMessage}
          onClose={() => setSelectedGift(null)}
          onMarkOpened={handleMarkOpened}
          onDelete={isOwnerUnlocked ? handleDeleteGift : undefined}
          onPrev={
            selectedIndex > 0 ? () => handleSelectGift(activeGifts[selectedIndex - 1]) : undefined
          }
          onNext={
            selectedIndex >= 0 && selectedIndex < activeGifts.length - 1
              ? () => handleSelectGift(activeGifts[selectedIndex + 1])
              : undefined
          }
        />
      )}

      {showShareModal && shareTarget && (
        <ShareModal
          tree={shareTarget.tree}
          ownerCode={shareTarget.code}
          giftCount={
            activeTree && shareTarget.tree.id === activeTree.id
              ? activeGifts.length
              : giftCounts[shareTarget.tree.id] || 0
          }
          onClose={() => setShowShareModal(false)}
        />
      )}

      {showLettersDrawer && activeTree && (
        <LettersDrawer
          treeTitle={activeTree.title}
          gifts={activeGifts}
          messages={activeMessages}
          canOpen={canOpenCurrent}
          onClose={() => setShowLettersDrawer(false)}
          onSelectGift={handleSelectGift}
        />
      )}

      {toast && (
        <div
          role="status"
          className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 z-50 max-w-[calc(100vw-2rem)] text-center px-5 py-2.5 rounded-xl bg-[#FAF6EE] text-[#241B15] text-xs font-semibold shadow-lg border border-[#D4A857]/50"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <FirnoteApp />
    </ErrorBoundary>
  );
}
