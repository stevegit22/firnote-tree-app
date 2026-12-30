import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Gift,
  KeyRound,
  Lock,
  Pencil,
  Share2,
  Unlock,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  GiftRecord,
  isTreeCurrentlyUnlocked,
  SCENE_OPTIONS,
  TreeRecord,
} from '../types/tree';
import { ChristmasTreeCanvas } from './ChristmasTreeCanvas';
import { GiftBoxSvg } from './GiftBoxSvg';
import { SnowOverlay } from './SnowOverlay';

interface TreeRoomViewProps {
  tree: TreeRecord;
  gifts: GiftRecord[];
  isOwnerUnlocked: boolean;
  justLeftGift?: boolean;
  loadingGifts?: boolean;
  musicOn?: boolean;
  onToggleMusic?: () => void;
  onLeaveGift: () => void;
  onSelectGift: (gift: GiftRecord) => void;
  onOpenLetters: () => void;
  onEditTree: () => void;
  onShareTree: () => void;
  onToggleUnlock: () => void;
  onEnterOwnerCode: () => void;
  onCreateOwnTree: () => void;
}

function formatUnlockDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Holiday Morning';
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function getCountdownText(iso: string, isUnlocked: boolean): string {
  if (isUnlocked) return 'Ready to unwrap';
  const target = Date.parse(iso);
  if (Number.isNaN(target)) return 'Sealed';
  const diff = target - Date.now();
  if (diff <= 0) return 'Ready to unwrap';
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  const mins = Math.floor((diff % 3600000) / 60000);
  if (days > 0) return `${days}d ${hours}h left`;
  if (hours > 0) return `${hours}h ${mins}m left`;
  return `${Math.max(1, mins)}m left`;
}

export const TreeRoomView: React.FC<TreeRoomViewProps> = ({
  tree,
  gifts,
  isOwnerUnlocked,
  justLeftGift = false,
  loadingGifts = false,
  musicOn = false,
  onToggleMusic,
  onLeaveGift,
  onSelectGift,
  onOpenLetters,
  onEditTree,
  onShareTree,
  onToggleUnlock,
  onEnterOwnerCode,
  onCreateOwnTree,
}) => {
  const scene = SCENE_OPTIONS.find((s) => s.id === tree.scene) || SCENE_OPTIONS[0];
  const unlocked = isTreeCurrentlyUnlocked(tree);
  const [countdown, setCountdown] = useState(() => getCountdownText(tree.unlockAt, unlocked));

  useEffect(() => {
    setCountdown(getCountdownText(tree.unlockAt, unlocked));
    if (unlocked) return;
    const timer = window.setInterval(() => {
      setCountdown(getCountdownText(tree.unlockAt, isTreeCurrentlyUnlocked(tree)));
    }, 30000);
    return () => window.clearInterval(timer);
  }, [tree, unlocked]);

  const openedCount = gifts.filter((g) => g.isOpened).length;

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-4 sm:py-5 lg:py-8">
      <section
        className="relative w-full min-h-[520px] sm:min-h-[600px] lg:min-h-[660px] rounded-2xl overflow-hidden border border-[#D4A857]/25 flex flex-col justify-between"
        style={{ background: scene.fallbackBg }}
      >
        <img
          src={scene.imageUrl}
          alt={scene.name}
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div
          className={`absolute inset-0 ${
            scene.isLightRoom
              ? 'bg-gradient-to-b from-[#16120E]/55 via-transparent to-[#16120E]/75'
              : 'bg-gradient-to-b from-[#07110E]/65 via-transparent to-[#07110E]/85'
          }`}
        />
        <SnowOverlay enabled={tree.snowEnabled} />

        {/* Top Header inside Stage */}
        <div className="relative z-10 p-4 sm:p-7 flex flex-col lg:flex-row lg:items-start lg:justify-between gap-3.5 sm:gap-4">
          <div className="max-w-xl min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#E8C981] mb-1">
              <span>{tree.ownerName}&apos;s Tree</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{gifts.length} {gifts.length === 1 ? 'gift' : 'gifts'}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{countdown}</span>
            </div>
            <h1
              className="font-display text-2xl sm:text-4xl font-semibold text-[#FAF6EE] drop-shadow tracking-tight break-words"
              style={{ textWrap: 'balance' }}
            >
              {tree.title}
            </h1>
            {tree.greeting && (
              <p className="mt-1.5 sm:mt-2 text-[13px] sm:text-sm text-[#EFE8DB] drop-shadow max-w-lg leading-relaxed break-words">
                {tree.greeting}
              </p>
            )}
          </div>

          {/* Action Toolbar */}
          <div className="flex flex-wrap items-center gap-2">
            {isOwnerUnlocked ? (
              <>
                <button
                  type="button"
                  onClick={onOpenLetters}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg bg-[#0B1713]/80 backdrop-blur border border-white/20 text-xs font-medium text-[#FAF6EE] hover:bg-[#11231D] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span className="tabular-nums">
                    Letters ({openedCount}/{gifts.length})
                  </span>
                </button>
                <button
                  type="button"
                  onClick={onToggleUnlock}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg bg-[#0B1713]/80 backdrop-blur border border-white/20 text-xs font-medium text-[#FAF6EE] hover:bg-[#11231D] transition-colors whitespace-nowrap cursor-pointer"
                >
                  {tree.isUnlocked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                  <span>{tree.isUnlocked ? 'Seal' : 'Unlock'}</span>
                </button>
                <button
                  type="button"
                  onClick={onEditTree}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg bg-[#0B1713]/80 backdrop-blur border border-white/20 text-xs font-medium text-[#FAF6EE] hover:bg-[#11231D] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={onShareTree}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg bg-[#0B1713]/80 backdrop-blur border border-white/20 text-xs font-medium text-[#FAF6EE] hover:bg-[#11231D] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Share</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={onEnterOwnerCode}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg bg-[#0B1713]/80 backdrop-blur border border-white/20 text-xs font-medium text-[#FAF6EE] hover:bg-[#11231D] transition-colors whitespace-nowrap cursor-pointer"
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span>Owner Code</span>
              </button>
            )}

            {onToggleMusic && (
              <button
                type="button"
                onClick={onToggleMusic}
                aria-label={musicOn ? 'Mute holiday music box' : 'Play holiday music box'}
                title={musicOn ? 'Mute Music Box' : 'Play Music Box'}
                className={`min-w-[40px] min-h-[40px] px-2.5 flex items-center justify-center rounded-lg backdrop-blur border text-xs font-medium transition-colors cursor-pointer ${
                  musicOn
                    ? 'bg-[#D4A857]/25 border-[#D4A857]/60 text-[#FAF6EE]'
                    : 'bg-[#0B1713]/80 border-white/20 text-[#FAF6EE] hover:bg-[#11231D]'
                }`}
              >
                {musicOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </button>
            )}

            <button
              type="button"
              onClick={onLeaveGift}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] sm:min-h-[40px] rounded-lg bg-[#D4A857] text-[#141A16] font-semibold text-sm hover:bg-[#E1BA6F] transition-colors whitespace-nowrap cursor-pointer"
            >
              <Gift className="w-4 h-4" />
              <span>Leave a Gift</span>
            </button>
          </div>
        </div>

        {/* Centerpiece Tree + Gifts Under the Branches */}
        <div className="relative z-10 flex flex-col items-center justify-end px-3 sm:px-4 pb-6 sm:pb-8 pt-1 sm:pt-2">
          <ChristmasTreeCanvas
            treeColor={tree.treeColor}
            treeStyle={tree.treeStyle}
            lights={tree.lights}
            garland={tree.garland}
            topper={tree.topper}
            skirt={tree.skirt}
            ornaments={tree.ornaments}
            className="w-[255px] min-[390px]:w-[295px] sm:w-[370px] lg:w-[410px] h-auto -mb-8 sm:-mb-10"
          />

          <div className="relative z-20 w-full max-w-4xl">
            {loadingGifts ? (
              <p className="text-center text-xs text-[#EAE2D3] py-6">Gathering gifts under the tree...</p>
            ) : gifts.length === 0 ? (
              <div className="mx-auto max-w-md text-center rounded-xl bg-[#0B1713]/80 backdrop-blur border border-white/15 px-4 sm:px-5 py-4 mt-4">
                <p className="text-sm font-medium text-[#FAF6EE]">Be the first to leave a wrapped gift</p>
                <p className="text-xs text-[#C6BCAE] mt-1">
                  Tap Leave a Gift to wrap a box and seal a secret note underneath.
                </p>
              </div>
            ) : (
              <div className="flex flex-wrap items-end justify-center gap-2.5 sm:gap-5 mt-4">
                {gifts.map((gift) => (
                  <button
                    key={gift.id}
                    type="button"
                    onClick={() => onSelectGift(gift)}
                    className="group flex flex-col items-center transition-transform duration-150 hover:-translate-y-1.5 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A857] rounded-xl p-1 cursor-pointer gift-pop-in"
                  >
                    <GiftBoxSvg
                      boxStyle={gift.boxStyle}
                      ribbonStyle={gift.ribbonStyle}
                      pattern={gift.pattern}
                      tagShape={gift.tagShape}
                      isOpened={gift.isOpened && unlocked && isOwnerUnlocked}
                      className="w-[74px] h-[74px] min-[390px]:w-20 min-[390px]:h-20 sm:w-24 sm:h-24 drop-shadow-lg"
                    />
                    <span className="mt-0.5 text-[11px] sm:text-xs font-medium text-[#FAF6EE] bg-[#0B1713]/80 backdrop-blur px-2 sm:px-2.5 py-0.5 rounded-md border border-white/10 max-w-[90px] sm:max-w-[104px] truncate">
                      {gift.senderLabel}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      <div className="mt-4 sm:mt-5 flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-[#B5AC9D] break-words">
        <span>
          {unlocked
            ? isOwnerUnlocked
              ? 'Unlocked with your secret code — tap any box under the tree to unwrap and read.'
              : 'Enter the secret owner code above to decrypt and read the letters under this tree.'
            : `Gifts stay sealed until ${formatUnlockDate(tree.unlockAt)}.`}
          <span aria-hidden="true"> · </span>
          <span className="tabular-nums break-all">Tree ID: {tree.id}</span>
        </span>
      </div>

      {!isOwnerUnlocked && (
        <div
          className={`mt-6 rounded-2xl border px-6 py-5 flex flex-wrap items-center justify-between gap-4 transition-colors ${
            justLeftGift
              ? 'bg-[#1A332A] border-[#D4A857]/55'
              : 'bg-[#11231D] border-white/10'
          }`}
        >
          <div className="max-w-xl">
            <p className="font-display text-lg sm:text-xl font-semibold text-[#FAF6EE]">
              {justLeftGift
                ? `Your gift is waiting under ${tree.ownerName}'s tree!`
                : `Want your own Christmas tree?`}
            </p>
            <p className="text-xs sm:text-sm text-[#C6BCAE] mt-1 leading-relaxed">
              {justLeftGift
                ? 'Now make your own tree and share the link so friends can leave secret gifts for you too.'
                : `Make a tree in under a minute and share your link with anyone who left you a gift.`}
            </p>
          </div>
          <button
            type="button"
            onClick={onCreateOwnTree}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#D4A857] text-[#141A16] font-semibold text-sm hover:bg-[#E1BA6F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Make my tree</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};
