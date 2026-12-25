import React, { useState } from 'react';
import {
  Play,
  RotateCcw,
  Trophy,
  BookOpen,
  Download,
  UserCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { ASSETS } from '../data/quotes';
import type { BrowserProfile, GameScreen, SavedMatch } from '../types';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface SplashViewProps {
  profile: BrowserProfile;
  savedMatch: SavedMatch | null;
  onUpdateName: (name: string) => void;
  onEnterLobby: () => void;
  onResumeSaved: () => void;
  onStartNewGame: () => void;
  onNavigate: (screen: GameScreen) => void;
}

export const SplashView: React.FC<SplashViewProps> = ({
  profile,
  savedMatch,
  onUpdateName,
  onEnterLobby,
  onResumeSaved,
  onStartNewGame,
  onNavigate,
}) => {
  const [nameInput, setNameInput] = useState(profile.playerName || '');
  const [showDownloadInfo, setShowDownloadInfo] = useState(false);
  const { isInstallable, isInstalled, install } = usePWAInstall();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = nameInput.trim() || 'Challenger';
    onUpdateName(cleaned);
    onEnterLobby();
  };

  return (
    <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-12">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
        {/* Left Visual Showcase Card */}
        <div className="relative overflow-hidden rounded-3xl border border-amber-400/25 bg-[#1A1228] lg:col-span-6 min-h-[340px] flex flex-col justify-end">
          <img
            src={ASSETS.splashArt}
            alt="Quote Challenge By QC Challenger featuring the cockroach mascot"
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0D0914] via-[#0D0914]/45 to-transparent" />
          <div className="relative z-10 p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <img
                src={ASSETS.iconMain}
                alt="QC Mascot Icon"
                referrerPolicy="no-referrer"
                className="h-14 w-14 rounded-2xl border-2 border-amber-300/70 object-cover shadow-lg"
              />
              <div>
                <p className="text-xs font-medium tracking-wide text-amber-300">
                  By: QC Challenger
                </p>
                <h1 className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl text-balance">
                  Quote Challenge
                </h1>
              </div>
            </div>
            <p className="mt-3 max-w-md text-sm text-amber-100/85 leading-relaxed">
              Movies, television, sitcoms, and cartoons. Guess the exact title
              for 5 points and who said it (character, actor, or AKA) for 5
              points.
            </p>
          </div>
        </div>

        {/* Right Check-In & Launch Controls */}
        <div className="flex flex-col justify-between rounded-3xl border border-amber-400/20 bg-[#1A1228] p-6 sm:p-8 lg:col-span-6">
          <div>
            {profile.isReturningVisitor ? (
              <div className="mb-6 flex items-start justify-between gap-4 border-b border-amber-400/15 pb-5">
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-emerald-300">
                    <UserCheck className="h-4 w-4" aria-hidden="true" />
                    <span>Browser Recognized · Welcome Back</span>
                  </div>
                  <h2 className="mt-1 font-display text-2xl font-bold text-amber-50">
                    {profile.playerName}
                  </h2>
                  <p className="mt-1 text-xs text-amber-100/70 tabular-nums">
                    {profile.totalCombinedPoints.toLocaleString()} combined pts ·{' '}
                    {profile.gamesWon} wins · Best streak {profile.bestStreak}
                  </p>
                </div>
                <img
                  src={ASSETS.icon192}
                  alt="QC Challenger Emblem"
                  referrerPolicy="no-referrer"
                  className="h-12 w-12 rounded-xl border border-amber-400/30 object-cover shrink-0"
                />
              </div>
            ) : (
              <div className="mb-6 border-b border-amber-400/15 pb-5">
                <div className="flex items-center gap-2 text-xs font-semibold text-amber-300">
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  <span>First-Time Browser Check-In</span>
                </div>
                <h2 className="mt-1 font-display text-2xl font-bold text-amber-50">
                  Claim Your Challenger Name
                </h2>
                <p className="mt-1 text-sm text-amber-100/75">
                  Your browser caches your check-in automatically so your
                  combined leaderboard points stack every time you return.
                </p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="challenger-name"
                  className="block text-sm font-medium text-amber-100/90"
                >
                  Challenger Name
                </label>
                <input
                  id="challenger-name"
                  type="text"
                  maxLength={32}
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder="Enter your name or nickname"
                  className="mt-2 w-full min-h-[48px] rounded-xl border border-amber-400/25 bg-[#0D0914] px-4 text-base text-amber-50 placeholder:text-amber-100/35 focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/30"
                />
              </div>

              {savedMatch && (
                <div className="rounded-2xl border border-amber-400/30 bg-amber-400/10 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold text-amber-300">
                        Saved Game Ready
                      </p>
                      <p className="text-sm font-semibold text-white tabular-nums">
                        {savedMatch.mode === '2P' ? 'Two Player' : 'One Player'}{' '}
                        · Goal {savedMatch.targetScore} pts ·{' '}
                        {savedMatch.players
                          .map((p) => `${p.name}: ${p.score}`)
                          .join(' vs ')}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (nameInput.trim()) onUpdateName(nameInput.trim());
                        onResumeSaved();
                      }}
                      className="qc-gold-button inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 text-sm font-bold text-slate-950 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <RotateCcw className="h-4 w-4" aria-hidden="true" />
                      Resume Match
                    </button>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap gap-3 pt-1">
                <button
                  type="submit"
                  className="qc-gold-button inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl px-6 text-base font-extrabold text-slate-950 transition-transform active:scale-[0.98] whitespace-nowrap cursor-pointer"
                >
                  <Play className="h-5 w-5 fill-current" aria-hidden="true" />
                  Enter Theater Lobby
                </button>

                {savedMatch && (
                  <button
                    type="button"
                    onClick={() => {
                      if (nameInput.trim()) onUpdateName(nameInput.trim());
                      onStartNewGame();
                    }}
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-amber-400/30 bg-[#0D0914] px-5 text-sm font-semibold text-amber-200 hover:bg-amber-400/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    New Game
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* Secondary Utility Actions */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-amber-400/15 pt-5">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onNavigate('LEADERBOARD')}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 text-sm font-medium text-amber-100 hover:bg-white/10 transition-colors whitespace-nowrap cursor-pointer"
              >
                <Trophy className="h-4 w-4 text-amber-400" aria-hidden="true" />
                Leaderboard
              </button>
              <button
                type="button"
                onClick={() => onNavigate('RULES')}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 text-sm font-medium text-amber-100 hover:bg-white/10 transition-colors whitespace-nowrap cursor-pointer"
              >
                <BookOpen className="h-4 w-4 text-purple-400" aria-hidden="true" />
                Rules
              </button>
            </div>

            {!isInstalled && (
              <button
                type="button"
                onClick={() => {
                  if (isInstallable) {
                    void install();
                  } else {
                    setShowDownloadInfo(true);
                  }
                }}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-amber-400/35 bg-amber-400/10 px-4 text-sm font-semibold text-amber-200 hover:bg-amber-400/20 transition-colors whitespace-nowrap cursor-pointer"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                Download App
              </button>
            )}
          </div>
        </div>
      </div>

      {showDownloadInfo && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="download-guide-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-amber-400/25 bg-[#1A1228] p-6 shadow-2xl">
            <div className="flex items-center justify-between gap-4">
              <h3
                id="download-guide-title"
                className="font-display text-lg font-bold text-amber-200"
              >
                Download Quote Challenge (PWA)
              </h3>
              <button
                type="button"
                onClick={() => setShowDownloadInfo(false)}
                className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-amber-100/70 hover:bg-white/10 cursor-pointer"
                aria-label="Close download guide"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-3 text-sm text-amber-100/85 leading-relaxed">
              Quote Challenge is configured as an installable Progressive Web
              App with offline play enabled:
            </p>
            <ul className="mt-3 space-y-2 text-sm text-amber-100/80">
              <li>
                • <strong>Desktop Chrome / Edge</strong>: Open the app directly
                in its own browser tab and click the install icon in the address
                bar (or the <strong>Install App</strong> button).
              </li>
              <li>
                • <strong>Android</strong>: Tap the browser menu and select{' '}
                <strong>Install app</strong> / <strong>Add to Home screen</strong>.
              </li>
              <li>
                • <strong>iPhone / iPad Safari</strong>: Tap{' '}
                <strong>Share</strong> → <strong>Add to Home Screen</strong>.
              </li>
            </ul>
            <button
              type="button"
              onClick={() => setShowDownloadInfo(false)}
              className="qc-gold-button mt-5 w-full min-h-[44px] rounded-xl text-sm font-bold text-slate-950 cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </section>
  );
};
