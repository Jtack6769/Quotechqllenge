import React from 'react';
import { Crown, Trophy, RotateCcw, Home } from 'lucide-react';
import { ASSETS } from '../data/quotes';
import type { PlayerMode, PlayerState, TheaterId } from '../types';

interface VictoryViewProps {
  mode: PlayerMode;
  theaterId: TheaterId;
  targetScore: 100 | 250 | 500;
  players: PlayerState[];
  pioneerJustClaimed: boolean;
  onPlayAgain: () => void;
  onViewLeaderboard: () => void;
  onBackToLobby: () => void;
}

export const VictoryView: React.FC<VictoryViewProps> = ({
  mode,
  theaterId,
  targetScore,
  players,
  pioneerJustClaimed,
  onPlayAgain,
  onViewLeaderboard,
  onBackToLobby,
}) => {
  const sorted = [...players].sort((a, b) => b.score - a.score);
  const winner = sorted[0];

  const theaterName =
    theaterId === 'out-of-this-world'
      ? 'Out of This World Theater'
      : theaterId === 'drive-in'
        ? 'Drive-In Theater'
        : 'Indoor Theater';

  return (
    <section className="mx-auto max-w-3xl px-4 py-10 sm:px-6 pb-24 sm:pb-12">
      <div className="overflow-hidden rounded-3xl border border-amber-400/40 bg-[#1A1228] p-6 sm:p-10 text-center">
        <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-3xl border-2 border-amber-300/70 bg-[#0D0914] shadow-xl">
          <img
            src={ASSETS.icon192}
            alt="Victory QC Mascot"
            referrerPolicy="no-referrer"
            className="h-20 w-20 rounded-2xl object-cover"
          />
        </div>

        <p className="mt-5 text-xs font-semibold tracking-wide text-amber-300">
          {theaterName} · Target {targetScore} Points Reached
        </p>
        <h1 className="mt-1 font-display text-3xl font-extrabold text-white sm:text-4xl text-balance">
          {mode === '2P'
            ? `${winner.name} Wins the Match!`
            : `Victory, ${winner.name}!`}
        </h1>

        {pioneerJustClaimed && (
          <div className="mx-auto mt-5 inline-flex items-center gap-2 rounded-2xl border border-amber-400 bg-amber-400/15 px-5 py-3 text-sm font-bold text-amber-200">
            <Crown className="h-5 w-5 text-amber-300" aria-hidden="true" />
            You claimed the First-to-100 Forever Pioneer spot!
          </div>
        )}

        <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {sorted.map((p, idx) => (
            <div
              key={p.id}
              className="rounded-2xl border border-white/10 bg-[#0D0914] p-4 text-left"
            >
              <p className="text-xs text-amber-300">
                {mode === '2P' ? `#${idx + 1} Place` : 'Final Scorecard'}
              </p>
              <h2 className="font-display text-xl font-bold text-white">
                {p.name}
              </h2>
              <p className="mt-2 font-mono text-2xl font-bold text-amber-300 tabular-nums">
                {p.score} pts
              </p>
              <p className="mt-1 text-xs text-amber-100/70 tabular-nums">
                Titles: {p.correctTitles} · Speakers: {p.correctSpeakers} · Best
                streak: {p.bestStreak}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onPlayAgain}
            className="qc-gold-button inline-flex min-h-[48px] items-center gap-2 rounded-xl px-6 text-sm font-extrabold text-slate-950 whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Play Again
          </button>
          <button
            type="button"
            onClick={onViewLeaderboard}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-amber-400/35 bg-[#0D0914] px-5 text-sm font-semibold text-amber-200 hover:bg-amber-400/10 whitespace-nowrap cursor-pointer"
          >
            <Trophy className="h-4 w-4 text-amber-400" aria-hidden="true" />
            Leaderboard
          </button>
          <button
            type="button"
            onClick={onBackToLobby}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-white/15 bg-[#0D0914] px-5 text-sm font-medium text-amber-100 hover:bg-white/10 whitespace-nowrap cursor-pointer"
          >
            <Home className="h-4 w-4" aria-hidden="true" />
            Lobby
          </button>
        </div>
      </div>
    </section>
  );
};
