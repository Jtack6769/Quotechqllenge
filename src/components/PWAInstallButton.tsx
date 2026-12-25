import React, { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'topbar' | 'hero';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'topbar',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className={
          variant === 'hero'
            ? 'qc-gold-button inline-flex min-h-[44px] items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold text-slate-950 transition-transform active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer'
            : 'qc-gold-button inline-flex min-h-[40px] items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold text-slate-950 transition-transform active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer'
        }
      >
        <Download className="h-4 w-4" aria-hidden="true" />
        Install App
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowGuide(true)}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-amber-400/40 bg-amber-400/10 px-3.5 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-400/20 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Smartphone className="h-4 w-4" aria-hidden="true" />
          Install on iOS
        </button>

        {showGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
          >
            <div className="w-full max-w-sm rounded-2xl border border-amber-400/25 bg-[#1A1228] p-6 shadow-2xl">
              <div className="flex items-center justify-between gap-4">
                <h3
                  id="ios-install-title"
                  className="font-display text-lg font-bold text-amber-100"
                >
                  Install Quote Challenge
                </h3>
                <button
                  type="button"
                  onClick={() => setShowGuide(false)}
                  className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-amber-200/70 hover:bg-white/10 hover:text-amber-100 cursor-pointer"
                  aria-label="Close install guide"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <ol className="mt-4 space-y-2.5 text-sm text-amber-100/85 leading-relaxed">
                <li>1. Tap the <strong>Share</strong> button in the Safari toolbar.</li>
                <li>2. Scroll down and choose <strong>Add to Home Screen</strong>.</li>
                <li>3. Launch Quote Challenge anytime—even offline.</li>
              </ol>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="qc-gold-button mt-5 w-full min-h-[44px] rounded-xl text-sm font-bold text-slate-950 cursor-pointer"
              >
                Got It
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
