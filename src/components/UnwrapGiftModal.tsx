import React, { useEffect, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Download, Lock, Trash2, X } from 'lucide-react';
import { GiftMessageRecord, GiftRecord } from '../types/tree';
import { GiftBoxSvg } from './GiftBoxSvg';
import { downloadLetterCardPng } from '../lib/exportCard';
import { playUnwrapChime } from '../lib/audio';

interface UnwrapGiftModalProps {
  gift: GiftRecord;
  message: GiftMessageRecord | null;
  canOpen: boolean;
  isOwner: boolean;
  unlockLabel: string;
  loadingMessage?: boolean;
  onClose: () => void;
  onMarkOpened: (giftId: string) => Promise<void>;
  onDelete?: (giftId: string) => Promise<void>;
  onPrev?: () => void;
  onNext?: () => void;
}

const CONFETTI_PIECES = [
  { left: '16%', color: '#D4A857', cx: '-46px', delay: '0ms' },
  { left: '28%', color: '#B93836', cx: '-24px', delay: '40ms' },
  { left: '42%', color: '#FAF6EE', cx: '-10px', delay: '20ms' },
  { left: '52%', color: '#D4A857', cx: '18px', delay: '60ms' },
  { left: '64%', color: '#4B826B', cx: '38px', delay: '10ms' },
  { left: '76%', color: '#B93836', cx: '54px', delay: '50ms' },
  { left: '84%', color: '#F2D69A', cx: '28px', delay: '80ms' },
  { left: '34%', color: '#FAF6EE', cx: '-36px', delay: '90ms' },
];

export const UnwrapGiftModal: React.FC<UnwrapGiftModalProps> = ({
  gift,
  message,
  canOpen,
  isOwner,
  unlockLabel,
  loadingMessage = false,
  onClose,
  onMarkOpened,
  onDelete,
  onPrev,
  onNext,
}) => {
  const [revealed, setRevealed] = useState(gift.isOpened && canOpen);
  const [celebrating, setCelebrating] = useState(false);
  const [savedCard, setSavedCard] = useState(false);

  useEffect(() => {
    setRevealed(gift.isOpened && canOpen);
    setCelebrating(false);
    setSavedCard(false);
  }, [gift.id, gift.isOpened, canOpen]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowLeft' && onPrev) onPrev();
      else if (e.key === 'ArrowRight' && onNext) onNext();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, onPrev, onNext]);

  const handleUnwrap = async () => {
    setCelebrating(true);
    setRevealed(true);
    playUnwrapChime();
    if (!gift.isOpened) {
      await onMarkOpened(gift.id);
    }
    window.setTimeout(() => setCelebrating(false), 1250);
  };

  const handleSaveCard = () => {
    if (!message) return;
    downloadLetterCardPng(gift, message);
    setSavedCard(true);
    window.setTimeout(() => setSavedCard(false), 2000);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-3 sm:p-4 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="unwrap-gift-title"
    >
      <div className="modal-rise relative w-full max-w-lg max-h-[90dvh] overflow-y-auto clean-scroll rounded-2xl border border-[#D4A857]/30 bg-[#11231D] text-[#F5EFE4]">
        {/* Celebratory confetti burst */}
        {celebrating && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden z-20">
            {CONFETTI_PIECES.map((c, idx) => (
              <span
                key={idx}
                className="confetti-piece absolute top-14 w-2.5 h-3.5 rounded-[2px]"
                style={
                  {
                    left: c.left,
                    backgroundColor: c.color,
                    animationDelay: c.delay,
                    '--cx': c.cx,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>
        )}

        {/* Top bar */}
        <div className="flex items-center justify-between gap-3 px-6 py-4 border-b border-white/10">
          <div className="text-xs text-[#C6BCAE]">
            <span>Gift from </span>
            <span className="text-[#FAF6EE] font-medium">{gift.senderLabel}</span>
            {gift.createdAtLabel && (
              <>
                <span aria-hidden="true"> · </span>
                <span>{gift.createdAtLabel}</span>
              </>
            )}
          </div>
          <div className="flex items-center gap-1">
            {onPrev && (
              <button
                type="button"
                onClick={onPrev}
                aria-label="Previous gift"
                className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-[#C6BCAE] hover:text-[#FAF6EE] hover:bg-white/10 transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            )}
            {onNext && (
              <button
                type="button"
                onClick={onNext}
                aria-label="Next gift"
                className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-[#C6BCAE] hover:text-[#FAF6EE] hover:bg-white/10 transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close gift"
              className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-[#C6BCAE] hover:text-[#FAF6EE] hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Locked state */}
        {!canOpen ? (
          <div className="p-8 text-center">
            <div className="mx-auto w-36 h-36 mb-4">
              <GiftBoxSvg
                boxStyle={gift.boxStyle}
                ribbonStyle={gift.ribbonStyle}
                pattern={gift.pattern}
                tagShape={gift.tagShape}
                isOpened={false}
                className="w-full h-full"
              />
            </div>
            <div className="inline-flex items-center gap-2 text-xs text-[#D4A857] mb-2">
              <Lock className="w-3.5 h-3.5" />
              <span>Sealed Until {unlockLabel}</span>
            </div>
            <h2 id="unwrap-gift-title" className="font-display text-2xl font-semibold text-[#FAF6EE] mb-2">
              A surprise from {gift.senderLabel}
            </h2>
            <p className="text-sm text-[#C6BCAE] leading-relaxed max-w-sm mx-auto">
              {isOwner
                ? 'This letter is sealed until your chosen opening date. You can unlock your tree anytime from the toolbar above to read it early.'
                : 'Only the tree owner can untie and read the secret letter tucked inside this box.'}
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-6 px-5 py-2.5 rounded-lg bg-white/10 hover:bg-white/15 text-[#FAF6EE] text-sm font-medium transition-colors cursor-pointer"
            >
              Close
            </button>
          </div>
        ) : !revealed ? (
          /* Ready to unwrap state */
          <div className="p-8 text-center">
            <div className="mx-auto w-44 h-44 mb-5 gift-pop-in">
              <GiftBoxSvg
                boxStyle={gift.boxStyle}
                ribbonStyle={gift.ribbonStyle}
                pattern={gift.pattern}
                tagShape={gift.tagShape}
                isOpened={false}
                className="w-full h-full"
              />
            </div>
            <h2 id="unwrap-gift-title" className="font-display text-2xl font-semibold text-[#FAF6EE] mb-2">
              For you, from {gift.senderLabel}
            </h2>
            <p className="text-sm text-[#C6BCAE] mb-6">
              Pull the ribbon to pop the lid and read the letter inside.
            </p>
            <button
              type="button"
              onClick={handleUnwrap}
              className="px-7 py-3 rounded-lg bg-[#D4A857] text-[#141A16] font-semibold text-sm hover:bg-[#E1BA6F] transition-colors cursor-pointer"
            >
              Untie &amp; Unwrap
            </button>
          </div>
        ) : (
          /* Opened parchment letter */
          <div className="p-6">
            <div className="rounded-xl bg-[#FAF6EE] text-[#241B15] p-6 md:p-8 border border-[#D4A857]/40">
              {loadingMessage ? (
                <p className="text-sm text-[#6B5D50] py-8 text-center">Opening letter...</p>
              ) : message ? (
                <>
                  {message.wishWord && (
                    <h2
                      id="unwrap-gift-title"
                      className="font-display text-2xl font-semibold text-[#241B15] mb-4"
                      style={{ textWrap: 'balance' }}
                    >
                      {message.wishWord}
                    </h2>
                  )}
                  <p className="text-[15px] leading-7 text-[#342820] whitespace-pre-wrap">
                    {message.message}
                  </p>
                  <div className="mt-6 pt-4 border-t border-[#241B15]/10 flex items-center justify-between gap-3">
                    <span className="font-display text-base italic text-[#5B483A]">
                      — {message.senderName}
                    </span>
                    {gift.createdAtLabel && (
                      <span className="text-xs text-[#7D6C5E]">{gift.createdAtLabel}</span>
                    )}
                  </div>
                </>
              ) : (
                <p className="text-sm text-[#6B5D50] py-6 text-center">
                  This gift box was unwrapped.
                </p>
              )}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
              {isOwner && onDelete ? (
                <button
                  type="button"
                  onClick={() => onDelete(gift.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-[#E59D9B] hover:bg-[#B93836]/20 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Remove</span>
                </button>
              ) : (
                <span />
              )}
              <div className="flex items-center gap-2">
                {message && (
                  <button
                    type="button"
                    onClick={handleSaveCard}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-white/15 bg-[#0B1713]/70 hover:bg-white/10 text-xs font-medium text-[#FAF6EE] transition-colors cursor-pointer"
                  >
                    {savedCard ? (
                      <Check className="w-3.5 h-3.5 text-[#D4A857]" />
                    ) : (
                      <Download className="w-3.5 h-3.5 text-[#D4A857]" />
                    )}
                    <span>{savedCard ? 'Saved!' : 'Save Card'}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-2 rounded-lg bg-[#D4A857] text-[#141A16] font-semibold text-sm hover:bg-[#E1BA6F] transition-colors cursor-pointer"
                >
                  Keep in Gallery
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
