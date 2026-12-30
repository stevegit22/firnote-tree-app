import React, { useEffect } from 'react';
import { Download, X } from 'lucide-react';
import { GiftMessageRecord, GiftRecord } from '../types/tree';
import { GiftBoxSvg } from './GiftBoxSvg';
import { downloadAllLettersTxt } from '../lib/exportCard';

interface LettersDrawerProps {
  treeTitle: string;
  gifts: GiftRecord[];
  messages: Record<string, GiftMessageRecord>;
  canOpen: boolean;
  onClose: () => void;
  onSelectGift: (gift: GiftRecord) => void;
}

export const LettersDrawer: React.FC<LettersDrawerProps> = ({
  treeTitle,
  gifts,
  messages,
  canOpen,
  onClose,
  onSelectGift,
}) => {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="letters-drawer-title"
    >
      <div className="modal-rise w-full max-w-md h-[100dvh] pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] bg-[#11231D] border-l border-[#D4A857]/25 flex flex-col">
        <div className="flex items-center justify-between gap-3 px-6 py-4 border-b border-white/10">
          <div>
            <h2 id="letters-drawer-title" className="font-display text-xl font-semibold text-[#FAF6EE]">
              Keepsake Letters
            </h2>
            <p className="text-xs text-[#C6BCAE] mt-0.5 tabular-nums">
              {treeTitle} · {gifts.length} {gifts.length === 1 ? 'gift' : 'gifts'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close keepsake letters"
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-[#C6BCAE] hover:text-[#FAF6EE] hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto clean-scroll p-5 space-y-3">
          {gifts.length === 0 ? (
            <div className="text-center py-12 px-4">
              <p className="font-display text-lg text-[#FAF6EE] mb-2">No gifts under the tree yet</p>
              <p className="text-xs text-[#C6BCAE] leading-relaxed">
                Share your tree link with friends so they can start leaving wrapped notes.
              </p>
            </div>
          ) : (
            gifts.map((gift) => {
              const msg = messages[gift.id];
              return (
                <button
                  key={gift.id}
                  type="button"
                  onClick={() => onSelectGift(gift)}
                  className="w-full text-left flex items-center gap-4 p-3.5 rounded-xl bg-[#0B1713] border border-white/10 hover:border-[#D4A857]/50 transition-colors cursor-pointer"
                >
                  <GiftBoxSvg
                    boxStyle={gift.boxStyle}
                    ribbonStyle={gift.ribbonStyle}
                    pattern={gift.pattern}
                    tagShape={gift.tagShape}
                    isOpened={gift.isOpened && canOpen}
                    className="w-14 h-14 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-medium text-[#FAF6EE] truncate">
                        {gift.senderLabel}
                      </span>
                      <span className="text-xs text-[#C6BCAE] shrink-0">
                        {canOpen ? (gift.isOpened ? 'Opened' : 'Ready') : 'Sealed'}
                      </span>
                    </div>
                    <p className="text-xs text-[#C6BCAE] mt-1 line-clamp-2 leading-relaxed">
                      {canOpen && gift.isOpened && msg
                        ? msg.wishWord || msg.message
                        : canOpen
                        ? 'Tap to untie the ribbon and read this note.'
                        : 'Sealed until unlock day.'}
                    </p>
                  </div>
                </button>
              );
            })
          )}
        </div>

        {canOpen && gifts.length > 0 && (
          <div className="p-4 border-t border-white/10 bg-[#0B1713]/70">
            <button
              type="button"
              onClick={() => downloadAllLettersTxt(treeTitle, gifts, messages)}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg border border-white/15 hover:border-[#D4A857]/60 text-xs font-medium text-[#FAF6EE] transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-[#D4A857]" />
              <span>Download All Letters (.txt)</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
