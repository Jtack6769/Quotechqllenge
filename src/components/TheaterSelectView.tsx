import React, { useState } from 'react';
import { ArrowLeft, Film, Tv, Laugh, Sparkles, Flame } from 'lucide-react';
import { THEATERS } from '../data/quotes';
import type { PlayerMode, QuoteCategory, TheaterId } from '../types';

interface TheaterSelectViewProps {
  mode: PlayerMode;
  playerNames: string[];
  onBack: () => void;
  onStartMatch: (
    theaterId: TheaterId,
    categoryFilter: QuoteCategory | 'ALL'
  ) => void;
}

export const TheaterSelectView: React.FC<TheaterSelectViewProps> = ({
  mode,
  playerNames,
  onBack,
  onStartMatch,
}) => {
  const [categoryFilter, setCategoryFilter] = useState<QuoteCategory | 'ALL'>(
    'ALL'
  );

  const categories: {
    id: QuoteCategory | 'ALL';
    label: string;
    icon: React.ReactNode;
  }[] = [
    { id: 'ALL', label: 'All Shows', icon: <Sparkles className="h-4 w-4" /> },
    { id: 'Movie', label: 'Movies', icon: <Film className="h-4 w-4" /> },
    { id: 'TV', label: 'Television', icon: <Tv className="h-4 w-4" /> },
    { id: 'Sitcom', label: 'Sitcoms', icon: <Laugh className="h-4 w-4" /> },
    { id: 'Cartoon', label: 'Cartoons', icon: <Flame className="h-4 w-4" /> },
  ];

  return (
    <section className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-amber-300">
            {mode === '2P'
              ? `Two Player · ${playerNames.join(' vs ')}`
              : `One Player · ${playerNames[0]}`}
          </p>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Pick Your Theater
          </h1>
        </div>

        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-white/15 bg-[#1A1228] px-4 text-sm font-medium text-amber-100 hover:bg-white/10 transition-colors whitespace-nowrap cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Lobby
        </button>
      </div>

      {/* Category Filter Segmented Control */}
      <div className="mb-8 flex flex-wrap items-center gap-2 rounded-2xl border border-amber-400/15 bg-[#1A1228] p-2">
        <span className="px-3 text-xs font-semibold text-amber-200/75">
          Quote Mix:
        </span>
        {categories.map((cat) => {
          const active = categoryFilter === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategoryFilter(cat.id)}
              className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl px-4 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                active
                  ? 'qc-gold-button text-slate-950'
                  : 'text-amber-100/80 hover:bg-white/10 hover:text-white'
              }`}
            >
              {cat.icon}
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Three Theater Cards */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {THEATERS.map((theater) => (
          <div
            key={theater.id}
            className="group flex flex-col overflow-hidden rounded-3xl border border-amber-400/25 bg-[#1A1228] transition-transform hover:-translate-y-1"
          >
            <div className="relative h-56 w-full overflow-hidden">
              <img
                src={theater.backdropImage}
                alt={theater.name}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1A1228] via-[#1A1228]/35 to-transparent" />
              <div className="absolute bottom-4 left-5 right-5">
                <p className="text-xs font-semibold text-amber-300 tabular-nums">
                  {theater.difficultyLabel} · {theater.subtitle}
                </p>
                <h2 className="mt-0.5 font-display text-2xl font-extrabold text-white">
                  {theater.name}
                </h2>
              </div>
            </div>

            <div className="flex flex-1 flex-col justify-between p-6 pt-3">
              <p className="text-sm text-amber-100/80 leading-relaxed">
                {theater.description}
              </p>

              <div className="mt-6 flex items-center justify-between border-t border-amber-400/15 pt-4">
                <div>
                  <span className="block text-xs text-amber-100/60">
                    Winning Score
                  </span>
                  <span className="font-mono text-2xl font-bold text-amber-300 tabular-nums">
                    {theater.targetScore} pts
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onStartMatch(theater.id, categoryFilter)}
                  className="qc-gold-button inline-flex min-h-[44px] items-center justify-center rounded-xl px-5 text-sm font-extrabold text-slate-950 whitespace-nowrap cursor-pointer"
                >
                  Start Show
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
