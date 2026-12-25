import React from 'react';
import { ArrowLeft, Crown, Medal, Trophy, UserCheck } from 'lucide-react';
import { ASSETS } from '../data/quotes';
import type { BrowserProfile, LeaderboardPayload } from '../types';

interface LeaderboardViewProps {
  leaderboard: LeaderboardPayload;
  profile: BrowserProfile;
  loading: boolean;
  onBack: () => void;
  onPlayNow: () => void;
}

export const LeaderboardView: React.FC<LeaderboardViewProps> = ({
  leaderboard,
  profile,
  loading,
  onBack,
  onPlayNow,
}) => {
  const { pioneerWinner, topThree, totalPlayers } = leaderboard;

  return (
    <section className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:py-10 pb-24 sm:pb-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-amber-300">
            Browser-Cached Hall of Fame · {totalPlayers} Challengers
          </p>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Leaderboard
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-white/15 bg-[#1A1228] px-4 text-sm font-medium text-amber-100 hover:bg-white/10 whitespace-nowrap cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Lobby
          </button>
          <button
            type="button"
            onClick={onPlayNow}
            className="qc-gold-button inline-flex min-h-[44px] items-center rounded-xl px-5 text-sm font-bold text-slate-950 whitespace-nowrap cursor-pointer"
          >
            Play Match
          </button>
        </div>
      </div>

      {/* Pioneer #1 Forever Plaque */}
      <div className="mb-8 overflow-hidden rounded-3xl border border-amber-400/45 bg-gradient-to-br from-[#2B1D3D] via-[#1A1228] to-[#0D0914] p-6 sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <div className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-amber-400/20 text-amber-300">
              <Crown className="h-8 w-8" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-bold tracking-wide text-amber-300">
                First to Hit 100 · Immortalized Forever
              </p>
              {pioneerWinner ? (
                <>
                  <h2 className="mt-1 font-display text-2xl font-extrabold text-white sm:text-3xl">
                    {pioneerWinner.name}
                  </h2>
                  <p className="mt-1 text-sm text-amber-100/75 tabular-nums">
                    Claimed on{' '}
                    {new Date(pioneerWinner.achievedAt).toLocaleDateString()} ·
                    Score {pioneerWinner.score} pts
                  </p>
                </>
              ) : (
                <>
                  <h2 className="mt-1 font-display text-2xl font-extrabold text-white sm:text-3xl">
                    Unclaimed Spot!
                  </h2>
                  <p className="mt-1 text-sm text-amber-100/75">
                    Be the very first challenger to reach 100 points and your
                    name stays up here forever.
                  </p>
                </>
              )}
            </div>
          </div>

          <img
            src={ASSETS.icon192}
            alt="Quote Challenge Pioneer Trophy Emblem"
            referrerPolicy="no-referrer"
            className="h-16 w-16 rounded-2xl border-2 border-amber-300/60 object-cover shrink-0"
          />
        </div>
      </div>

      {/* Top 3 Combined Points Podium */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-3xl border border-amber-400/20 bg-[#1A1228] p-6 lg:col-span-8">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="font-display text-xl font-bold text-white">
                Top 3 Combined Leaders
              </h2>
              <p className="text-xs text-amber-100/70">
                Points combine automatically every time a returning browser plays
              </p>
            </div>
            <Trophy className="h-5 w-5 text-amber-400" aria-hidden="true" />
          </div>

          {loading ? (
            <p className="py-8 text-center text-sm text-amber-100/60">
              Loading leaderboard standings...
            </p>
          ) : topThree.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-[#0D0914] p-6 text-center">
              <p className="text-sm text-amber-100/75">
                No combined scores recorded yet. Finish a round to put your
                name on the Top 3 board!
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {topThree.map((entry, idx) => {
                const isYou = entry.browserId === profile.browserId;
                return (
                  <div
                    key={entry.browserId}
                    className={`flex items-center justify-between gap-4 rounded-2xl border p-4 ${
                      isYou
                        ? 'border-amber-400/60 bg-amber-400/10'
                        : 'border-white/10 bg-[#0D0914]'
                    }`}
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <div
                        className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-mono text-base font-bold ${
                          idx === 0
                            ? 'bg-amber-400 text-slate-950'
                            : idx === 1
                              ? 'bg-slate-200 text-slate-950'
                              : 'bg-amber-700 text-amber-50'
                        }`}
                      >
                        #{idx + 1}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="font-display text-lg font-bold text-white truncate">
                            {entry.name}
                          </h3>
                          {isYou && (
                            <span className="text-xs font-semibold text-amber-300">
                              (You)
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-amber-100/65 tabular-nums">
                          {entry.gamesPlayed} games · {entry.wins} wins
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="font-mono text-xl font-bold text-amber-300 tabular-nums">
                        {entry.combinedPoints.toLocaleString()}
                      </span>
                      <span className="block text-xs text-amber-100/60">
                        combined pts
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Your Browser Check-In Card */}
        <div className="flex flex-col justify-between rounded-3xl border border-amber-400/20 bg-[#1A1228] p-6 lg:col-span-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-300">
              <UserCheck className="h-4 w-4" aria-hidden="true" />
              <span>Your Browser Record</span>
            </div>
            <h3 className="mt-2 font-display text-2xl font-bold text-white">
              {profile.playerName || 'Challenger'}
            </h3>

            <dl className="mt-5 space-y-3 border-t border-white/10 pt-4 text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-amber-100/70">Combined Points</dt>
                <dd className="font-mono font-bold text-amber-300 tabular-nums">
                  {profile.totalCombinedPoints.toLocaleString()}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-amber-100/70">Games Completed</dt>
                <dd className="font-mono font-bold text-white tabular-nums">
                  {profile.gamesPlayed}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-amber-100/70">Match Wins</dt>
                <dd className="font-mono font-bold text-white tabular-nums">
                  {profile.gamesWon}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-amber-100/70">Best Streak</dt>
                <dd className="font-mono font-bold text-white tabular-nums">
                  {profile.bestStreak}
                </dd>
              </div>
            </dl>
          </div>

          <div className="mt-6 flex items-center gap-2 text-xs text-amber-100/60">
            <Medal className="h-4 w-4 text-amber-300 shrink-0" aria-hidden="true" />
            <span>
              Keep playing from this browser to climb into the Top 3 combined
              spots.
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
