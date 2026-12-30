import React, { useState } from 'react';
import { Check, Copy, ExternalLink, KeyRound } from 'lucide-react';
import { buildTreeShareUrl, TreeRecord } from '../types/tree';
import { copyToClipboard } from '../lib/clipboard';

interface CodeSavedModalProps {
  tree: TreeRecord;
  ownerCode: string;
  onContinue: () => void;
}

export const CodeSavedModal: React.FC<CodeSavedModalProps> = ({
  tree,
  ownerCode,
  onContinue,
}) => {
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const shareUrl = buildTreeShareUrl(tree.id);

  const copyValue = async (val: string, setFlag: (v: boolean) => void) => {
    const ok = await copyToClipboard(val);
    setFlag(ok);
    if (ok) {
      window.setTimeout(() => setFlag(false), 2000);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-3 sm:p-4 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="code-saved-title"
    >
      <div className="modal-rise w-full max-w-md max-h-[90dvh] overflow-y-auto clean-scroll rounded-2xl bg-[#11231D] border border-[#D4A857]/35 text-[#F5EFE4] p-5 sm:p-7">
        <div className="flex items-center gap-2 text-xs text-[#D4A857] mb-2">
          <KeyRound className="w-4 h-4" />
          <span>No Account Needed</span>
        </div>
        <h2 id="code-saved-title" className="font-display text-2xl font-semibold text-[#FAF6EE]">
          Save your private owner code
        </h2>
        <p className="text-xs leading-relaxed text-[#C6BCAE] mt-2">
          Send the clickable link below to friends so they can drop gifts. Keep your owner code
          private—you will need it to read secret letters and edit {tree.title} on another device.
        </p>

        {/* Secret Owner Code Box */}
        <div className="mt-5 rounded-xl bg-[#0B1713] border border-[#D4A857]/40 p-4">
          <span className="block text-xs text-[#C6BCAE] mb-1.5">Private Owner Code (keep secret)</span>
          <div className="flex items-center justify-between gap-2">
            <code className="text-base sm:text-lg font-semibold tracking-wide sm:tracking-wider text-[#FAF6EE] tabular-nums select-all min-w-0 break-all">
              {ownerCode}
            </code>
            <button
              type="button"
              onClick={() => copyValue(ownerCode, setCopiedCode)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#D4A857] text-[#141A16] font-semibold text-xs hover:bg-[#E1BA6F] transition-colors shrink-0 cursor-pointer"
            >
              {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedCode ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
        </div>

        {/* Clickable Share Link for Friends */}
        <div className="mt-4">
          <span className="block text-xs text-[#C6BCAE] mb-1.5">Clickable Link for Friends</span>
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
              onClick={() => copyValue(shareUrl, setCopiedLink)}
              className="px-3.5 py-2.5 rounded-lg border border-white/15 hover:bg-white/10 text-xs font-medium text-[#FAF6EE] whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copiedLink ? 'Copied' : 'Copy Link'}
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={onContinue}
          className="mt-6 w-full py-3 rounded-lg bg-[#D4A857] text-[#141A16] font-semibold text-sm hover:bg-[#E1BA6F] transition-colors cursor-pointer"
        >
          I Saved My Code — Open Tree
        </button>
      </div>
    </div>
  );
};
