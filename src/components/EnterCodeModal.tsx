import React, { useState } from 'react';
import { X } from 'lucide-react';

interface EnterCodeModalProps {
  title?: string;
  subtitle?: string;
  submitLabel?: string;
  onClose: () => void;
  onSubmitOwnerCode: (ownerCode: string) => Promise<void>;
}

export const EnterCodeModal: React.FC<EnterCodeModalProps> = ({
  title = 'Open Private Tree',
  subtitle = 'Enter your secret owner code (not the link) to open your tree, read sealed letters, and make edits.',
  submitLabel = 'Open with Code',
  onClose,
  onSubmitOwnerCode,
}) => {
  const [ownerCode, setOwnerCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!ownerCode.trim()) {
      setError('Enter your secret owner code (like XXXX-XXXX-XXXX).');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmitOwnerCode(ownerCode.trim());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No tree matched that secret code.');
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-3 sm:p-4 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="enter-code-title"
    >
      <div className="modal-rise w-full max-w-md max-h-[90dvh] overflow-y-auto clean-scroll rounded-2xl bg-[#11231D] border border-[#D4A857]/25 text-[#F5EFE4] p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <h2 id="enter-code-title" className="font-display text-xl font-semibold text-[#FAF6EE]">
              {title}
            </h2>
            <p className="text-xs text-[#C6BCAE] mt-1 leading-relaxed">{subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-[#C6BCAE] hover:text-[#FAF6EE] hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="modal-owner-code" className="block text-xs font-medium text-[#D8D0C2] mb-1.5">
              Secret Owner Code
            </label>
            <input
              id="modal-owner-code"
              type="text"
              autoFocus
              value={ownerCode}
              onChange={(e) => setOwnerCode(e.target.value.toUpperCase())}
              placeholder="XXXX-XXXX-XXXX"
              className="w-full px-3.5 py-3 rounded-lg bg-[#0B1713] border border-white/15 text-base tracking-widest text-center font-medium text-[#FAF6EE] placeholder:text-[#8E867A] focus:outline-none focus:border-[#D4A857]"
            />
          </div>

          {error && (
            <p className="text-xs text-[#F2A3A1] bg-[#B93836]/20 border border-[#B93836]/40 rounded-lg px-3.5 py-2.5">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-sm font-medium text-[#C6BCAE] hover:text-[#FAF6EE] hover:bg-white/10 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 rounded-lg bg-[#D4A857] text-[#141A16] font-semibold text-sm hover:bg-[#E1BA6F] transition-colors disabled:opacity-60 cursor-pointer"
            >
              {submitting ? 'Opening...' : submitLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
