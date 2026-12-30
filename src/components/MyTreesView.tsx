import React from 'react';
import { Eye, KeyRound, Pencil, Plus, Share2, Trash2 } from 'lucide-react';
import {
  isTreeCurrentlyUnlocked,
  SavedTreeRef,
  SCENE_OPTIONS,
  TreeRecord,
} from '../types/tree';
import { ChristmasTreeCanvas } from './ChristmasTreeCanvas';

interface MyTreesViewProps {
  savedRefs: SavedTreeRef[];
  treesById: Record<string, TreeRecord>;
  giftCounts: Record<string, number>;
  loading: boolean;
  onCreateTree: () => void;
  onOpenWithCode: () => void;
  onOpenTree: (tree: TreeRecord, ownerCode: string) => void;
  onEditTree: (tree: TreeRecord, ownerCode: string) => void;
  onShareTree: (tree: TreeRecord, ownerCode: string) => void;
  onForgetTree: (treeId: string) => void;
}

export const MyTreesView: React.FC<MyTreesViewProps> = ({
  savedRefs,
  treesById,
  giftCounts,
  loading,
  onCreateTree,
  onOpenWithCode,
  onOpenTree,
  onEditTree,
  onShareTree,
  onForgetTree,
}) => {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 lg:py-14">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8 sm:mb-10 pb-6 border-b border-white/10">
        <div>
          <p className="text-xs text-[#D4A857] mb-1">Saved on This Browser</p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#FAF6EE] tracking-tight">
            My Trees
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
          <button
            type="button"
            onClick={onOpenWithCode}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] sm:min-h-0 rounded-lg border border-white/15 text-[#FAF6EE] text-sm font-medium hover:bg-white/10 transition-colors whitespace-nowrap cursor-pointer"
          >
            <KeyRound className="w-4 h-4" />
            <span>Open with Code</span>
          </button>
          <button
            type="button"
            onClick={onCreateTree}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] sm:min-h-0 rounded-lg bg-[#D4A857] text-[#141A16] font-semibold text-sm hover:bg-[#E1BA6F] transition-colors whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>New Tree</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="py-16 text-center text-sm text-[#C6BCAE]">Loading your saved trees...</div>
      ) : savedRefs.length === 0 ? (
        <div className="py-16 px-6 rounded-2xl border border-white/10 bg-[#11231D]/60 text-center">
          <h2 className="font-display text-2xl font-semibold text-[#FAF6EE] mb-2">
            No trees saved on this device yet
          </h2>
          <p className="text-sm text-[#C6BCAE] max-w-md mx-auto mb-6 leading-relaxed">
            Create a tree to get a clickable link for your friends and a private owner code for
            reading your secret letters.
          </p>
          <button
            type="button"
            onClick={onCreateTree}
            className="px-6 py-2.5 rounded-lg bg-[#D4A857] text-[#141A16] font-semibold text-sm hover:bg-[#E1BA6F] transition-colors cursor-pointer"
          >
            Make my tree
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {savedRefs.map((ref) => {
            const tree = treesById[ref.id];
            if (!tree) {
              return (
                <article
                  key={ref.id}
                  className="rounded-2xl border border-white/10 bg-[#11231D] p-5 flex flex-col justify-between gap-4"
                >
                  <div>
                    <p className="text-xs text-[#C6BCAE] tabular-nums mb-1">{ref.id}</p>
                    <h2 className="font-display text-xl font-semibold text-[#FAF6EE] truncate">
                      {ref.title}
                    </h2>
                    <p className="text-xs text-[#A89F90] mt-2">
                      Could not load this tree right now.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onForgetTree(ref.id)}
                    className="self-start text-xs text-[#E59D9B] hover:underline cursor-pointer"
                  >
                    Remove from list
                  </button>
                </article>
              );
            }

            const scene = SCENE_OPTIONS.find((s) => s.id === tree.scene) || SCENE_OPTIONS[0];
            const count = giftCounts[tree.id] ?? 0;
            const unlocked = isTreeCurrentlyUnlocked(tree);

            return (
              <article
                key={tree.id}
                className="rounded-2xl overflow-hidden border border-white/10 bg-[#11231D] flex flex-col"
              >
                <div
                  className="relative h-56 flex items-end justify-center overflow-hidden cursor-pointer"
                  onClick={() => onOpenTree(tree, ref.ownerCode)}
                  style={{ background: scene.fallbackBg }}
                >
                  <img
                    src={scene.imageUrl}
                    alt={scene.name}
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover object-center"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/15" />
                  <ChristmasTreeCanvas
                    treeColor={tree.treeColor}
                    treeStyle={tree.treeStyle}
                    lights={tree.lights}
                    garland={tree.garland}
                    topper={tree.topper}
                    skirt={tree.skirt}
                    ornaments={tree.ornaments}
                    className="relative z-10 w-44 h-auto -mb-3"
                  />
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <div className="text-xs text-[#C6BCAE] tabular-nums mb-1">
                      <span>{count} {count === 1 ? 'gift' : 'gifts'}</span>
                      <span aria-hidden="true"> · </span>
                      <span>{unlocked ? 'Unlocked' : 'Sealed'}</span>
                    </div>
                    <h2 className="font-display text-xl font-semibold text-[#FAF6EE] truncate">
                      {tree.title}
                    </h2>
                    <p className="text-xs text-[#A89F90] mt-1 tabular-nums truncate">
                      Code: {ref.ownerCode}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-white/10">
                    <button
                      type="button"
                      onClick={() => onOpenTree(tree, ref.ownerCode)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#D4A857] text-[#141A16] font-semibold text-xs hover:bg-[#E1BA6F] transition-colors cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Open</span>
                    </button>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onEditTree(tree, ref.ownerCode)}
                        aria-label={`Edit ${tree.title}`}
                        className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-[#C6BCAE] hover:text-[#FAF6EE] hover:bg-white/10 transition-colors cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onShareTree(tree, ref.ownerCode)}
                        aria-label={`Share ${tree.title}`}
                        className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-[#C6BCAE] hover:text-[#FAF6EE] hover:bg-white/10 transition-colors cursor-pointer"
                      >
                        <Share2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onForgetTree(tree.id)}
                        aria-label={`Remove ${tree.title} from this device`}
                        className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-[#C6BCAE] hover:text-[#E59D9B] hover:bg-[#B93836]/20 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
