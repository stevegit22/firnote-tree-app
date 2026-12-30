import React, { useEffect, useState } from 'react';
import { Download, PlusSquare, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'compact' | 'menu';
  className?: string;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'compact',
  className = '',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  useEffect(() => {
    if (!showIOSGuide) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowIOSGuide(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showIOSGuide]);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={
          variant === 'menu'
            ? `w-full inline-flex items-center gap-2 py-2.5 text-left text-sm font-medium text-[#D4A857] cursor-pointer ${className}`
            : `inline-flex items-center gap-1.5 hover:text-[#FAF6EE] transition-colors cursor-pointer ${className}`
        }
      >
        <Download className="w-3.5 h-3.5" />
        <span>Install App</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={
            variant === 'menu'
              ? `w-full inline-flex items-center gap-2 py-2.5 text-left text-sm font-medium text-[#D4A857] cursor-pointer ${className}`
              : `inline-flex items-center gap-1.5 hover:text-[#FAF6EE] transition-colors cursor-pointer ${className}`
          }
        >
          <Download className="w-3.5 h-3.5" />
          <span>Add to Home Screen</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-4 pb-[max(1rem,env(safe-area-inset-bottom))]"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
          >
            <div className="modal-rise w-full max-w-sm rounded-2xl bg-[#11231D] border border-[#D4A857]/35 text-[#F5EFE4] p-6">
              <div className="flex items-start justify-between gap-3 mb-3">
                <h2 id="ios-install-title" className="font-display text-xl font-semibold text-[#FAF6EE]">
                  Add Firnote to iPhone
                </h2>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Close install guide"
                  className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-[#C6BCAE] hover:text-[#FAF6EE] hover:bg-white/10 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <ol className="space-y-3 text-sm text-[#D8D0C2] leading-relaxed">
                <li className="flex items-start gap-2.5">
                  <Share className="w-4 h-4 text-[#D4A857] shrink-0 mt-1" />
                  <span>
                    Tap the <strong className="text-[#FAF6EE]">Share</strong> button in Safari&apos;s
                    toolbar.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <PlusSquare className="w-4 h-4 text-[#D4A857] shrink-0 mt-1" />
                  <span>
                    Scroll down and tap <strong className="text-[#FAF6EE]">Add to Home Screen</strong>.
                  </span>
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full py-2.5 rounded-lg bg-[#D4A857] text-[#141A16] font-semibold text-sm hover:bg-[#E1BA6F] transition-colors cursor-pointer"
              >
                Got it
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
