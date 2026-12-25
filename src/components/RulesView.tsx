import React from 'react';
import { ArrowLeft, Target, Award, Sparkles, Crown } from 'lucide-react';
import { ASSETS } from '../data/quotes';

interface RulesViewProps {
  onBack: () => void;
  onPlay: () => void;
}

export const RulesView: React.FC<RulesViewProps> = ({ onBack, onPlay }) => {
  return (
    <section className="mx-auto max-w-4xl px-4 py-6 sm:px-6 lg:py-10 pb-24 sm:pb-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-amber-300">
            Quote Challenge · By: QC Challenger
          </p>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Official Game Rules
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
            onClick={onPlay}
            className="qc-gold-button inline-flex min-h-[44px] items-center rounded-xl px-5 text-sm font-bold text-slate-950 whitespace-nowrap cursor-pointer"
          >
            Start Playing
          </button>
        </div>
      </div>

      <div className="space-y-5">
        <div className="flex flex-col gap-4 rounded-3xl border border-amber-400/25 bg-[#1A1228] p-6 sm:flex-row sm:items-center">
          <img
            src={ASSETS.iconMain}
            alt="QC Cockroach Mascot"
            referrerPolicy="no-referrer"
            className="h-16 w-16 rounded-2xl border border-amber-400/50 object-cover shrink-0"
          />
          <div>
            <h2 className="font-display text-xl font-bold text-white">
              Up to 10 Points Per Quote
            </h2>
            <p className="mt-1 text-sm text-amber-100/80 leading-relaxed">
              Every round puts a famous line from a <strong>Movie</strong>,{' '}
              <strong>TV Show</strong>, <strong>Sitcom</strong>, or{' '}
              <strong>Cartoon</strong> on the marquee. Score 5 points for the
              title and 5 points for who said it!
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-3xl border border-amber-400/20 bg-[#1A1228] p-6">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-amber-400/15 text-amber-300">
              <Target className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="mt-4 font-display text-lg font-bold text-white">
              1. Guess the Show (+5 pts · Dead On)
            </h3>
            <p className="mt-2 text-sm text-amber-100/75 leading-relaxed">
              You must nail the exact title of the movie, series, sitcom, or
              cartoon. Capitalization and small punctuation are ignored, but the
              show title itself has to be dead on.
            </p>
          </div>

          <div className="rounded-3xl border border-purple-400/20 bg-[#1A1228] p-6">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-purple-500/15 text-purple-300">
              <Sparkles className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="mt-4 font-display text-lg font-bold text-white">
              2. Who Said It (+5 pts · Flexible)
            </h3>
            <p className="mt-2 text-sm text-amber-100/75 leading-relaxed">
              Answer with the <strong>character name</strong>, the{' '}
              <strong>real-life actor or voice actor</strong>, or a{' '}
              <strong>well-known AKA / nickname</strong> (like &ldquo;Heisenberg&rdquo;
              or &ldquo;Prison Mike&rdquo;).
            </p>
          </div>

          <div className="rounded-3xl border border-amber-400/20 bg-[#1A1228] p-6">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-amber-400/15 text-amber-300">
              <Award className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="mt-4 font-display text-lg font-bold text-white">
              3. Three Theaters (100 / 250 / 500)
            </h3>
            <p className="mt-2 text-sm text-amber-100/75 leading-relaxed">
              Pick <strong>Indoor Theater</strong> (first to 100),{' '}
              <strong>Drive-In Theater</strong> (first to 250), or{' '}
              <strong>Out of This World Theater</strong> (first to 500) in
              One-Player or Two-Player mode.
            </p>
          </div>

          <div className="rounded-3xl border border-amber-400/20 bg-[#1A1228] p-6">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-rose-500/15 text-rose-300">
              <Crown className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="mt-4 font-display text-lg font-bold text-white">
              4. Forever Pioneer & Combined Top 3
            </h3>
            <p className="mt-2 text-sm text-amber-100/75 leading-relaxed">
              The first player to hit 100 points goes on the Leaderboard forever.
              Every time your cached browser returns and plays, your points
              combine toward the Top 3 standings.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
