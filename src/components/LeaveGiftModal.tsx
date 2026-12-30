import React, { useState } from 'react';
import { Shuffle, X } from 'lucide-react';
import {
  BOX_STYLES,
  BoxStyleId,
  FIELD_LIMITS,
  PAPER_PATTERNS,
  PaperPatternId,
  RIBBON_STYLES,
  RibbonStyleId,
  TAG_SHAPES,
  TagShapeId,
  TreeRecord,
} from '../types/tree';
import { GiftBoxSvg } from './GiftBoxSvg';
import { NewGiftPayload } from '../lib/treeService';

interface LeaveGiftModalProps {
  tree: TreeRecord;
  onClose: () => void;
  onSubmit: (payload: NewGiftPayload) => Promise<void>;
}

export const LeaveGiftModal: React.FC<LeaveGiftModalProps> = ({
  tree,
  onClose,
  onSubmit,
}) => {
  const [boxStyle, setBoxStyle] = useState<BoxStyleId>('crimson');
  const [ribbonStyle, setRibbonStyle] = useState<RibbonStyleId>('brass');
  const [pattern, setPattern] = useState<PaperPatternId>('plaid');
  const [tagShape, setTagShape] = useState<TagShapeId>('star');
  const [senderLabel, setSenderLabel] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [wishWord, setWishWord] = useState('');
  const [message, setMessage] = useState('');
  const [step, setStep] = useState<'wrap' | 'note'>('wrap');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleShuffleWrap = () => {
    const pick = <T,>(arr: readonly T[]): T => arr[Math.floor(Math.random() * arr.length)];
    setBoxStyle(pick(BOX_STYLES).id);
    setRibbonStyle(pick(RIBBON_STYLES).id);
    setPattern(pick(PAPER_PATTERNS).id);
    setTagShape(pick(TAG_SHAPES).id);
  };

  const WISH_PROMPTS = [
    'Thank you for this year',
    'My favorite memory',
    'Warm wishes for 2027',
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const trimmedMsg = message.trim();
    if (!trimmedMsg) {
      setError('Write a brief note before placing your gift under the tree.');
      return;
    }
    if (!isAnonymous && !senderLabel.trim()) {
      setError('Add your name or choose to send anonymously.');
      return;
    }
    setSubmitting(true);
    try {
      await onSubmit({
        senderLabel: isAnonymous ? 'Secret Friend' : senderLabel.trim(),
        isAnonymous: tree.allowAnonymous ? isAnonymous : false,
        boxStyle,
        ribbonStyle,
        pattern,
        tagShape,
        message: trimmedMsg,
        wishWord: wishWord.trim(),
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message.includes('permission')
            ? 'Could not place your gift right now. Please try again.'
            : err.message
          : 'Could not place your gift right now.'
      );
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-2.5 sm:p-4 pb-[max(0.625rem,env(safe-area-inset-bottom))]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="leave-gift-title"
    >
      <div className="modal-rise relative w-full max-w-2xl max-h-[90dvh] overflow-y-auto clean-scroll rounded-2xl bg-[#11231D] border border-[#D4A857]/25 text-[#F5EFE4]">
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-6 py-4 bg-[#11231D]/95 backdrop-blur border-b border-white/10">
          <div>
            <h2 id="leave-gift-title" className="font-display text-xl font-semibold text-[#FAF6EE]">
              Wrap a Gift for {tree.ownerName}
            </h2>
            <p className="text-xs text-[#C6BCAE] mt-0.5">
              Your note is encrypted and readable only with the tree owner&apos;s secret code
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close gift wrapper"
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-[#C6BCAE] hover:text-[#FAF6EE] hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step switcher */}
        <div className="px-4 sm:px-6 pt-4 sm:pt-5">
          <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-[#0B1713] border border-white/10">
            <button
              type="button"
              onClick={() => setStep('wrap')}
              className={`py-2.5 sm:py-2 px-2 sm:px-3 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap truncate cursor-pointer ${
                step === 'wrap'
                  ? 'bg-[#D4A857] text-[#141A16]'
                  : 'text-[#C6BCAE] hover:text-[#FAF6EE]'
              }`}
            >
              1. Wrap the Box
            </button>
            <button
              type="button"
              onClick={() => setStep('note')}
              className={`py-2.5 sm:py-2 px-2 sm:px-3 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap truncate cursor-pointer ${
                step === 'note'
                  ? 'bg-[#D4A857] text-[#141A16]'
                  : 'text-[#C6BCAE] hover:text-[#FAF6EE]'
              }`}
            >
              2. Seal Your Letter
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-4 sm:p-6">
          {step === 'wrap' ? (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
              {/* Live gift box preview */}
              <div className="md:col-span-5 flex flex-col items-center justify-center rounded-xl bg-[#0B1713] border border-white/10 p-6">
                <GiftBoxSvg
                  boxStyle={boxStyle}
                  ribbonStyle={ribbonStyle}
                  pattern={pattern}
                  tagShape={tagShape}
                  className="w-40 h-40"
                />
                <p className="mt-3 text-xs text-[#C6BCAE] tabular-nums">
                  {BOX_STYLES.find((b) => b.id === boxStyle)?.name} ·{' '}
                  {RIBBON_STYLES.find((r) => r.id === ribbonStyle)?.name}
                </p>
                <button
                  type="button"
                  onClick={handleShuffleWrap}
                  className="mt-4 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-white/15 bg-[#11231D] hover:border-[#D4A857]/60 text-xs font-medium text-[#FAF6EE] transition-colors cursor-pointer"
                >
                  <Shuffle className="w-3.5 h-3.5 text-[#D4A857]" />
                  <span>Shuffle Wrap</span>
                </button>
              </div>

              {/* Wrapping controls */}
              <div className="md:col-span-7 space-y-5">
                <div>
                  <label className="block text-xs font-medium text-[#D8D0C2] mb-2">
                    Wrapping Paper
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {BOX_STYLES.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setBoxStyle(opt.id)}
                        className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                          boxStyle === opt.id
                            ? 'border-[#D4A857] bg-[#1A332A] text-[#FAF6EE]'
                            : 'border-white/10 bg-[#0B1713]/60 text-[#C6BCAE] hover:text-[#FAF6EE]'
                        }`}
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full shrink-0 border border-white/25"
                          style={{ backgroundColor: opt.base }}
                        />
                        <span className="truncate">{opt.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#D8D0C2] mb-2">
                    Satin Ribbon
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {RIBBON_STYLES.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setRibbonStyle(opt.id)}
                        className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                          ribbonStyle === opt.id
                            ? 'border-[#D4A857] bg-[#1A332A] text-[#FAF6EE]'
                            : 'border-white/10 bg-[#0B1713]/60 text-[#C6BCAE] hover:text-[#FAF6EE]'
                        }`}
                      >
                        <span
                          className="w-3 h-3 rounded-full shrink-0 border border-black/20"
                          style={{ backgroundColor: opt.main }}
                        />
                        <span>{opt.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#D8D0C2] mb-2">
                    Paper Pattern
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {PAPER_PATTERNS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setPattern(opt.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                          pattern === opt.id
                            ? 'border-[#D4A857] bg-[#1A332A] text-[#FAF6EE]'
                            : 'border-white/10 bg-[#0B1713]/60 text-[#C6BCAE] hover:text-[#FAF6EE]'
                        }`}
                      >
                        {opt.name}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#D8D0C2] mb-2">
                    Hanging Tag Charm
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {TAG_SHAPES.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setTagShape(opt.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                          tagShape === opt.id
                            ? 'border-[#D4A857] bg-[#1A332A] text-[#FAF6EE]'
                            : 'border-white/10 bg-[#0B1713]/60 text-[#C6BCAE] hover:text-[#FAF6EE]'
                        }`}
                      >
                        {opt.name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {tree.allowAnonymous && (
                <label className="flex items-center justify-between gap-3 px-4 py-3 rounded-lg bg-[#0B1713] border border-white/10 cursor-pointer">
                  <div>
                    <span className="text-sm font-medium text-[#FAF6EE]">Send anonymously</span>
                    <p className="text-xs text-[#C6BCAE]">Sign your gift as Secret Friend</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={isAnonymous}
                    onChange={(e) => setIsAnonymous(e.target.checked)}
                    className="w-4 h-4 accent-[#D4A857] cursor-pointer"
                  />
                </label>
              )}

              {!isAnonymous && (
                <div>
                  <label htmlFor="gift-sender" className="block text-xs font-medium text-[#D8D0C2] mb-1.5">
                    From (your name or nickname)
                  </label>
                  <input
                    id="gift-sender"
                    type="text"
                    maxLength={FIELD_LIMITS.SENDER_LABEL_MAX}
                    value={senderLabel}
                    onChange={(e) => setSenderLabel(e.target.value)}
                    placeholder="e.g. Clara"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B1713] border border-white/15 text-sm text-[#FAF6EE] placeholder:text-[#8E867A] focus:outline-none focus:border-[#D4A857]"
                  />
                </div>
              )}

              <div>
                <label htmlFor="gift-wish" className="block text-xs font-medium text-[#D8D0C2] mb-1.5">
                  Short Wish Title (optional)
                </label>
                <input
                  id="gift-wish"
                  type="text"
                  maxLength={FIELD_LIMITS.WISH_WORD_MAX}
                  value={wishWord}
                  onChange={(e) => setWishWord(e.target.value)}
                  placeholder="e.g. Slow Mornings & Warm Tea"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B1713] border border-white/15 text-sm text-[#FAF6EE] placeholder:text-[#8E867A] focus:outline-none focus:border-[#D4A857]"
                />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {WISH_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => setWishWord(prompt)}
                      className="px-2.5 py-1 rounded-md border border-white/10 bg-[#0B1713]/70 hover:border-[#D4A857]/50 text-[11px] text-[#C6BCAE] hover:text-[#FAF6EE] transition-colors cursor-pointer"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="gift-message" className="text-xs font-medium text-[#D8D0C2]">
                    Secret Letter
                  </label>
                  <span className="text-xs text-[#A89F90] tabular-nums">
                    {message.length} / {FIELD_LIMITS.MESSAGE_MAX}
                  </span>
                </div>
                <textarea
                  id="gift-message"
                  rows={5}
                  maxLength={FIELD_LIMITS.MESSAGE_MAX}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write a holiday note, favorite memory from this year, or a wish for the next..."
                  className="w-full px-3.5 py-3 rounded-lg bg-[#FAF6EE] text-[#241B15] placeholder:text-[#8C7E70] text-sm leading-relaxed border border-[#D4A857]/40 focus:outline-none focus:ring-2 focus:ring-[#D4A857]"
                />
              </div>
            </div>
          )}

          {error && (
            <p className="mt-4 text-xs text-[#F2A3A1] bg-[#B93836]/20 border border-[#B93836]/40 rounded-lg px-3.5 py-2.5">
              {error}
            </p>
          )}

          <div className="mt-6 flex items-center justify-between gap-3 pt-4 border-t border-white/10">
            <button
              type="button"
              onClick={step === 'wrap' ? onClose : () => setStep('wrap')}
              className="px-4 py-2.5 rounded-lg text-sm font-medium text-[#C6BCAE] hover:text-[#FAF6EE] hover:bg-white/10 transition-colors cursor-pointer"
            >
              {step === 'wrap' ? 'Cancel' : 'Back to Wrapping'}
            </button>

            {step === 'wrap' ? (
              <button
                type="button"
                onClick={() => setStep('note')}
                className="px-5 py-2.5 rounded-lg bg-[#D4A857] text-[#141A16] font-semibold text-sm hover:bg-[#E1BA6F] transition-colors cursor-pointer"
              >
                Next: Write Note
              </button>
            ) : (
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-2.5 rounded-lg bg-[#D4A857] text-[#141A16] font-semibold text-sm hover:bg-[#E1BA6F] transition-colors disabled:opacity-60 cursor-pointer"
              >
                {submitting ? 'Sealing Gift...' : 'Place Under Tree'}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};
