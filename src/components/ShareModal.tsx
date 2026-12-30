import React, { useState } from 'react';
import { Check, Copy, Download, ExternalLink, Share2, X } from 'lucide-react';
import { buildTreeShareUrl, TreeRecord } from '../types/tree';
import { downloadInviteCardPng } from '../lib/exportCard';
import { copyToClipboard } from '../lib/clipboard';

interface ShareModalProps {
  tree: TreeRecord;
  ownerCode?: string | null;
  giftCount?: number;
  onClose: () => void;
}

export const ShareModal: React.FC<ShareModalProps> = ({
  tree,
  ownerCode,
  giftCount = 0,
  onClose,
}) => {
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedNote, setCopiedNote] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [downloadedCard, setDownloadedCard] = useState(false);

  const shareUrl = buildTreeShareUrl(tree.id);
  const shareText = `Leave a wrapped holiday gift and secret note under ${tree.title}:\n${shareUrl}`;
  const canNativeShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  const copyText = async (value: string, setter: (v: boolean) => void) => {
    const ok = await copyToClipboard(value);
    setter(ok);
    if (ok) {
      window.setTimeout(() => setter(false), 2000);
    }
  };

  const handleNativeShare = async () => {
    try {
      await navigator.share({
        title: tree.title,
        text: `Leave a wrapped holiday gift and secret note under ${tree.title}!`,
        url: shareUrl,
      });
    } catch {
      // User cancelled share sheet
    }
  };

  const handleDownloadCard = () => {
    downloadInviteCardPng(tree, giftCount);
    setDownloadedCard(true);
    window.setTimeout(() => setDownloadedCard(false), 2200);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-3 sm:p-4 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-tree-title"
    >
      <div className="modal-rise w-full max-w-md max-h-[90dvh] overflow-y-auto clean-scroll rounded-2xl bg-[#11231D] border border-[#D4A857]/25 text-[#F5EFE4] p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <h2 id="share-tree-title" className="font-display text-xl font-semibold text-[#FAF6EE]">
              Share {tree.title}
            </h2>
            <p className="text-xs text-[#C6BCAE] mt-1">
              Friends just click this link to open your tree and leave a gift.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close share dialog"
            className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-[#C6BCAE] hover:text-[#FAF6EE] hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <label className="block text-xs font-medium text-[#D8D0C2] mb-1.5">
          Clickable Tree Link
        </label>
        <div className="flex items-center gap-2">
          <a
            href={shareUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 min-w-0 inline-flex items-center gap-1.5 px-3 py-2.5 rounded-lg bg-[#0B1713] border border-white/15 text-xs text-[#E9C981] underline underline-offset-2 hover:border-[#D4A857]/60 transition-colors"
          >
            <span className="truncate">{shareUrl}</span>
            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
          </a>
          <button
            type="button"
            onClick={() => copyText(shareUrl, setCopiedUrl)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#D4A857] text-[#141A16] font-semibold text-xs hover:bg-[#E1BA6F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copiedUrl ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedUrl ? 'Copied' : 'Copy'}</span>
          </button>
        </div>

        {/* Quick Share Actions */}
        <div className={`mt-3 grid gap-2 ${canNativeShare ? 'grid-cols-2' : 'grid-cols-1'}`}>
          {canNativeShare && (
            <button
              type="button"
              onClick={handleNativeShare}
              className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg border border-[#D4A857]/35 bg-[#1A332A]/70 hover:bg-[#1A332A] text-xs font-medium text-[#FAF6EE] transition-colors cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5 text-[#D4A857]" />
              <span>Send via App</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleDownloadCard}
            className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg border border-white/15 bg-[#0B1713]/70 hover:bg-white/10 text-xs font-medium text-[#FAF6EE] transition-colors cursor-pointer"
          >
            {downloadedCard ? (
              <Check className="w-3.5 h-3.5 text-[#D4A857]" />
            ) : (
              <Download className="w-3.5 h-3.5 text-[#D4A857]" />
            )}
            <span>{downloadedCard ? 'Card Saved!' : 'Save Story Card'}</span>
          </button>
        </div>

        {ownerCode && (
          <div className="mt-4 rounded-xl bg-[#0B1713] border border-[#D4A857]/30 p-3.5">
            <span className="block text-xs text-[#C6BCAE] mb-1">
              Private Owner Code (keep secret — never send this with the link)
            </span>
            <div className="flex items-center justify-between gap-2">
              <code className="text-sm font-semibold tracking-wider text-[#FAF6EE] tabular-nums">
                {ownerCode}
              </code>
              <button
                type="button"
                onClick={() => copyText(ownerCode, setCopiedCode)}
                className="text-xs font-medium text-[#D4A857] hover:underline cursor-pointer"
              >
                {copiedCode ? 'Copied' : 'Copy Code'}
              </button>
            </div>
          </div>
        )}

        <div className="mt-5 pt-4 border-t border-white/10">
          <label className="block text-xs font-medium text-[#D8D0C2] mb-1.5">
            Ready-to-Send Message
          </label>
          <p className="text-xs leading-relaxed text-[#D8D0C2] bg-[#0B1713] border border-white/10 rounded-lg p-3 whitespace-pre-line break-all">
            {shareText}
          </p>
          <button
            type="button"
            onClick={() => copyText(shareText, setCopiedNote)}
            className="mt-3 w-full py-2.5 rounded-lg border border-white/15 hover:bg-white/10 text-xs font-medium text-[#FAF6EE] transition-colors cursor-pointer"
          >
            {copiedNote ? 'Message Copied' : 'Copy Message for WhatsApp or Instagram'}
          </button>
        </div>
      </div>
    </div>
  );
};
