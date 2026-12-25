import React, { useState } from 'react';
import {
  ArrowLeft,
  Save,
  Volume2,
  VolumeX,
  Lightbulb,
  SkipForward,
  Send,
  CheckCircle2,
  XCircle,
  Loader2,
  RotateCcw,
} from 'lucide-react';
import { ASSETS, THEATERS } from '../data/quotes';
import type {
  JudgeResult,
  PlayerMode,
  PlayerState,
  QuoteRecord,
  TheaterId,
} from '../types';

interface GamePlayViewProps {
  mode: PlayerMode;
  theaterId: TheaterId;
  targetScore: 100 | 250 | 500;
  players: PlayerState[];
  activePlayerIndex: number;
  roundNumber: number;
  currentQuote: QuoteRecord | null;
  loadingQuote: boolean;
  judging: boolean;
  lastResult: JudgeResult | null;
  soundEnabled: boolean;
  savedToast: boolean;
  onToggleSound: () => void;
  onSaveMatch: () => void;
  onNewGame: () => void;
  onBackToLobby: () => void;
  onSubmitGuess: (userTitle: string, userSpeaker: string) => void;
  onNextQuote: () => void;
  onUseHint: (tierIndex: number) => void;
}

export const GamePlayView: React.FC<GamePlayViewProps> = ({
  mode,
  theaterId,
  targetScore,
  players,
  activePlayerIndex,
  roundNumber,
  currentQuote,
  loadingQuote,
  judging,
  lastResult,
  soundEnabled,
  savedToast,
  onToggleSound,
  onSaveMatch,
  onNewGame,
  onBackToLobby,
  onSubmitGuess,
  onNextQuote,
  onUseHint,
}) => {
  const [titleGuess, setTitleGuess] = useState('');
  const [speakerGuess, setSpeakerGuess] = useState('');
  const [revealedHints, setRevealedHints] = useState<number>(0);

  const theater =
    THEATERS.find((t) => t.id === theaterId) ?? THEATERS[0];
  const activePlayer = players[activePlayerIndex] ?? players[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentQuote || judging || lastResult) return;
    onSubmitGuess(titleGuess, speakerGuess);
  };

  const handleAdvance = () => {
    setTitleGuess('');
    setSpeakerGuess('');
    setRevealedHints(0);
    onNextQuote();
  };

  const handleRevealHint = () => {
    if (!currentQuote || lastResult || revealedHints >= 3) return;
    const nextCount = revealedHints + 1;
    setRevealedHints(nextCount);
    onUseHint(nextCount - 1);
  };

  return (
    <section className="mx-auto max-w-6xl px-4 py-5 sm:px-6 lg:py-8 pb-24 sm:pb-10">
      {/* Compact Game HUD Bar */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-400/20 bg-[#1A1228] px-4 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onBackToLobby}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-white/10 bg-[#0D0914] px-3 text-xs font-semibold text-amber-100 hover:bg-white/10 whitespace-nowrap cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Lobby
          </button>
          <button
            type="button"
            onClick={onSaveMatch}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-amber-400/30 bg-amber-400/10 px-3 text-xs font-semibold text-amber-200 hover:bg-amber-400/20 whitespace-nowrap cursor-pointer"
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            {savedToast ? 'Saved!' : 'Save'}
          </button>
          <button
            type="button"
            onClick={onNewGame}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-white/10 bg-[#0D0914] px-3 text-xs font-semibold text-amber-100/80 hover:bg-white/10 whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            New Game
          </button>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-xs font-semibold text-amber-300">
              {theater.name}
            </p>
            <p className="text-xs text-amber-100/70 tabular-nums">
              Round {roundNumber} · Goal {targetScore} pts
            </p>
          </div>
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-white/10 bg-[#0D0914] text-amber-200 hover:bg-white/10 cursor-pointer"
          >
            {soundEnabled ? (
              <Volume2 className="h-4 w-4" />
            ) : (
              <VolumeX className="h-4 w-4 text-amber-100/40" />
            )}
          </button>
        </div>
      </div>

      {/* Player Scoreboards */}
      <div
        className={`mb-6 grid gap-4 ${
          mode === '2P' ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'
        }`}
      >
        {players.map((p, idx) => {
          const isActive = idx === activePlayerIndex;
          const pct = Math.min(100, Math.round((p.score / targetScore) * 100));
          return (
            <div
              key={p.id}
              className={`rounded-2xl border p-4 transition-colors ${
                isActive
                  ? 'border-amber-400 bg-[#1A1228]'
                  : 'border-white/10 bg-[#1A1228]/60 opacity-75'
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-amber-300">
                    {mode === '2P'
                      ? isActive
                        ? 'Your Turn'
                        : 'Waiting'
                      : 'Active Challenger'}
                  </p>
                  <h2 className="font-display text-lg font-bold text-white">
                    {p.name}
                  </h2>
                </div>
                <div className="text-right">
                  <span className="font-mono text-2xl font-bold text-amber-300 tabular-nums">
                    {p.score}
                  </span>
                  <span className="font-mono text-sm text-amber-100/60 tabular-nums">
                    {' '}
                    / {targetScore}
                  </span>
                  <p className="text-xs text-amber-100/70 tabular-nums">
                    Streak {p.streak} · Hints used {p.hintsUsed}
                  </p>
                </div>
              </div>
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#0D0914]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-purple-500 via-amber-400 to-yellow-300 transition-transform duration-300 origin-left"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Theater Stage */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
        {/* Quote Marquee Card */}
        <div className="relative flex flex-col justify-between overflow-hidden rounded-3xl border border-amber-400/30 bg-[#1A1228] p-6 sm:p-8 lg:col-span-7">
          <img
            src={theater.backdropImage}
            alt={theater.name}
            referrerPolicy="no-referrer"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0D0914]/70 via-[#1A1228]/85 to-[#0D0914]/95" />

          <div className="relative z-10">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <img
                  src={ASSETS.iconMain}
                  alt="QC Mascot"
                  referrerPolicy="no-referrer"
                  className="h-11 w-11 rounded-xl border border-amber-400/50 object-cover"
                />
                <div className="text-xs text-amber-200/80">
                  {currentQuote ? (
                    <span>
                      {currentQuote.category} · {currentQuote.era}
                    </span>
                  ) : (
                    <span>Cueing the projector...</span>
                  )}
                </div>
              </div>

              {mode === '2P' && (
                <span className="text-xs font-bold text-amber-300">
                  {activePlayer.name}&apos;s Line
                </span>
              )}
            </div>

            {loadingQuote || !currentQuote ? (
              <div className="my-14 flex flex-col items-center justify-center gap-3 text-center">
                <Loader2
                  className="h-8 w-8 animate-spin text-amber-400"
                  aria-hidden="true"
                />
                <p className="text-sm text-amber-100/75">
                  Rolling the next quote onto the marquee...
                </p>
              </div>
            ) : (
              <blockquote className="my-8 sm:my-10">
                <p className="font-display text-2xl font-bold leading-snug text-white sm:text-3xl lg:text-4xl text-balance">
                  &ldquo;{currentQuote.quoteText}&rdquo;
                </p>
              </blockquote>
            )}
          </div>

          {/* Revealed Hints Area */}
          {currentQuote && revealedHints > 0 && (
            <div className="relative z-10 mt-4 space-y-2 border-t border-amber-400/20 pt-4">
              <p className="text-xs font-semibold text-amber-300">
                Marquee Hints ({revealedHints}/3)
              </p>
              {currentQuote.hints.slice(0, revealedHints).map((hint, idx) => (
                <p key={idx} className="text-sm text-amber-100/85">
                  {idx + 1}. {hint}
                </p>
              ))}
            </div>
          )}
        </div>

        {/* Right Guessing & Reveal Console */}
        <div className="flex flex-col justify-between rounded-3xl border border-amber-400/25 bg-[#1A1228] p-6 sm:p-7 lg:col-span-5">
          {!lastResult ? (
            <form onSubmit={handleSubmit} className="flex h-full flex-col justify-between gap-5">
              <div className="space-y-5">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="guess-title"
                      className="text-sm font-semibold text-amber-100"
                    >
                      Show / Movie / Cartoon Title
                    </label>
                    <span className="font-mono text-xs font-bold text-amber-300">
                      Dead On · +5 pts
                    </span>
                  </div>
                  <input
                    id="guess-title"
                    type="text"
                    value={titleGuess}
                    onChange={(e) => setTitleGuess(e.target.value)}
                    placeholder="Exact title (e.g., Scarface)"
                    disabled={loadingQuote || judging}
                    className="mt-2 w-full min-h-[48px] rounded-xl border border-amber-400/25 bg-[#0D0914] px-4 text-base text-white placeholder:text-amber-100/35 focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/30"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="guess-speaker"
                      className="text-sm font-semibold text-amber-100"
                    >
                      Who Said It?
                    </label>
                    <span className="font-mono text-xs font-bold text-purple-300">
                      Char / Actor / AKA · +5 pts
                    </span>
                  </div>
                  <input
                    id="guess-speaker"
                    type="text"
                    value={speakerGuess}
                    onChange={(e) => setSpeakerGuess(e.target.value)}
                    placeholder="Character, real actor, or AKA"
                    disabled={loadingQuote || judging}
                    className="mt-2 w-full min-h-[48px] rounded-xl border border-amber-400/25 bg-[#0D0914] px-4 text-base text-white placeholder:text-amber-100/35 focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/30"
                  />
                </div>
              </div>

              <div className="space-y-3 pt-2">
                <button
                  type="submit"
                  disabled={
                    loadingQuote ||
                    judging ||
                    (!titleGuess.trim() && !speakerGuess.trim())
                  }
                  className="qc-gold-button inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl px-6 text-base font-extrabold text-slate-950 transition-transform active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  {judging ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      Checking Answer...
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" aria-hidden="true" />
                      Lock In Guess
                    </>
                  )}
                </button>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={handleRevealHint}
                    disabled={loadingQuote || judging || revealedHints >= 3}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-amber-400/30 bg-[#0D0914] px-4 text-sm font-semibold text-amber-200 hover:bg-amber-400/10 disabled:opacity-40 cursor-pointer"
                  >
                    <Lightbulb className="h-4 w-4 text-amber-400" aria-hidden="true" />
                    Hints ({3 - revealedHints})
                  </button>
                  <button
                    type="button"
                    onClick={() => onSubmitGuess('', '')}
                    disabled={loadingQuote || judging}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-white/15 bg-[#0D0914] px-4 text-sm font-medium text-amber-100/80 hover:bg-white/10 cursor-pointer"
                  >
                    <SkipForward className="h-4 w-4" aria-hidden="true" />
                    Reveal Answer
                  </button>
                </div>
              </div>
            </form>
          ) : (
            <div className="flex h-full flex-col justify-between gap-5">
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-amber-400/15 pb-3">
                  <span className="font-display text-xl font-extrabold text-white">
                    Round Result
                  </span>
                  <span className="font-mono text-2xl font-bold text-amber-300 tabular-nums">
                    +{lastResult.totalEarned} pts
                  </span>
                </div>

                <p className="text-sm text-amber-100/90 leading-relaxed">
                  {lastResult.feedback}
                </p>

                <div className="space-y-2.5 rounded-2xl border border-white/10 bg-[#0D0914] p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs text-amber-100/60">Show / Movie</p>
                      <p className="font-display text-base font-bold text-white">
                        {currentQuote?.title}
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-bold tabular-nums ${
                        lastResult.titleCorrect
                          ? 'text-emerald-400'
                          : 'text-rose-400'
                      }`}
                    >
                      {lastResult.titleCorrect ? (
                        <CheckCircle2 className="h-4 w-4" />
                      ) : (
                        <XCircle className="h-4 w-4" />
                      )}
                      +{lastResult.titlePoints} pts
                    </span>
                  </div>

                  <div className="border-t border-white/10 pt-2.5 flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs text-amber-100/60">
                        Who Said It (Char / Actor / AKA)
                      </p>
                      <p className="font-display text-base font-bold text-white">
                        {currentQuote?.speakerCharacter}
                      </p>
                      <p className="text-xs text-amber-100/75">
                        Actor: {currentQuote?.speakerActor}
                        {currentQuote?.speakerAkas.length
                          ? ` · AKA: ${currentQuote.speakerAkas.slice(0, 3).join(', ')}`
                          : ''}
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-bold tabular-nums shrink-0 ${
                        lastResult.speakerCorrect
                          ? 'text-emerald-400'
                          : 'text-rose-400'
                      }`}
                    >
                      {lastResult.speakerCorrect ? (
                        <CheckCircle2 className="h-4 w-4" />
                      ) : (
                        <XCircle className="h-4 w-4" />
                      )}
                      +{lastResult.speakerPoints} pts
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleAdvance}
                className="qc-gold-button inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl px-6 text-base font-extrabold text-slate-950 transition-transform active:scale-[0.98] cursor-pointer"
              >
                {mode === '2P'
                  ? `Next Quote (${players[(activePlayerIndex + 1) % players.length].name}'s Turn)`
                  : 'Next Quote →'}
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
