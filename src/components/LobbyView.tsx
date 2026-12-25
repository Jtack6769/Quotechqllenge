import React, { useState } from 'react';
import {
  User,
  Users,
  MessageSquarePlus,
  Trophy,
  BookOpen,
  RotateCcw,
  ArrowLeft,
} from 'lucide-react';
import { ASSETS } from '../data/quotes';
import type { GameScreen, PlayerMode } from '../types';

interface LobbyViewProps {
  playerName: string;
  hasSavedMatch: boolean;
  onSelectMode: (mode: PlayerMode, playerTwoName?: string) => void;
  onResumeSaved: () => void;
  onNavigate: (screen: GameScreen) => void;
}

export const LobbyView: React.FC<LobbyViewProps> = ({
  playerName,
  hasSavedMatch,
  onSelectMode,
  onResumeSaved,
  onNavigate,
}) => {
  const [showTwoPlayerModal, setShowTwoPlayerModal] = useState(false);
  const [p2Name, setP2Name] = useState('Player 2');

  return (
    <section className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-amber-300">
            Checked In · {playerName || 'Challenger'}
          </p>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Theater Lobby
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate('SPLASH')}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-white/15 bg-[#1A1228] px-4 text-sm font-medium text-amber-100 hover:bg-white/10 transition-colors whitespace-nowrap cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Home
          </button>
          {hasSavedMatch && (
            <button
              type="button"
              onClick={onResumeSaved}
              className="qc-gold-button inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 text-sm font-bold text-slate-950 whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Resume Saved
            </button>
          )}
        </div>
      </div>

      {/* Grand Theater Lobby Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl border border-amber-400/25 bg-[#1A1228]">
        <div className="relative h-64 sm:h-80 lg:h-96 w-full">
          <img
            src={ASSETS.lobbyBackdrop}
            alt="Quote Challenge Grand Theater Lobby showing One Player, Two Player, and Suggestions"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0D0914] via-[#0D0914]/35 to-transparent" />
          <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-amber-300">
                Choose Your Door
              </p>
              <h2 className="font-display text-2xl font-bold text-white sm:text-3xl text-balance">
                Step Inside the Quote Challenge Multiplex
              </h2>
            </div>
          </div>
        </div>

        {/* Interactive Lobby Doors + Suggestions Podium */}
        <div className="grid grid-cols-1 gap-4 p-5 sm:p-6 md:grid-cols-3">
          <button
            type="button"
            onClick={() => onSelectMode('1P')}
            className="group flex flex-col justify-between rounded-2xl border border-amber-400/30 bg-[#0D0914]/80 p-5 text-left transition-transform hover:-translate-y-0.5 hover:border-amber-400 cursor-pointer"
          >
            <div>
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-amber-400/15 text-amber-300">
                <User className="h-6 w-6" aria-hidden="true" />
              </div>
              <h3 className="mt-4 font-display text-xl font-bold text-white group-hover:text-amber-300 transition-colors">
                One Player Door
              </h3>
              <p className="mt-1.5 text-sm text-amber-100/75 leading-relaxed">
                Solo climb to 100, 250, or 500 points. Stack your combined
                browser score and chase the Pioneer plaque.
              </p>
            </div>
            <span className="mt-5 inline-flex items-center text-sm font-bold text-amber-300">
              Select Theater →
            </span>
          </button>

          <button
            type="button"
            onClick={() => setShowTwoPlayerModal(true)}
            className="group flex flex-col justify-between rounded-2xl border border-purple-400/30 bg-[#0D0914]/80 p-5 text-left transition-transform hover:-translate-y-0.5 hover:border-purple-400 cursor-pointer"
          >
            <div>
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-purple-500/15 text-purple-300">
                <Users className="h-6 w-6" aria-hidden="true" />
              </div>
              <h3 className="mt-4 font-display text-xl font-bold text-white group-hover:text-purple-300 transition-colors">
                Two Player Door
              </h3>
              <p className="mt-1.5 text-sm text-amber-100/75 leading-relaxed">
                Pass-and-play head-to-head duel. Alternate quotes and race to
                hit the target score first.
              </p>
            </div>
            <span className="mt-5 inline-flex items-center text-sm font-bold text-purple-300">
              Set Up 2P Duel →
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('SUGGESTIONS')}
            className="group flex flex-col justify-between rounded-2xl border border-rose-400/30 bg-[#0D0914]/80 p-5 text-left transition-transform hover:-translate-y-0.5 hover:border-rose-400 cursor-pointer"
          >
            <div>
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-rose-500/15 text-rose-300">
                <MessageSquarePlus className="h-6 w-6" aria-hidden="true" />
              </div>
              <h3 className="mt-4 font-display text-xl font-bold text-white group-hover:text-rose-300 transition-colors">
                Suggestions Podium
              </h3>
              <p className="mt-1.5 text-sm text-amber-100/75 leading-relaxed">
                Drop your favorite movie, TV, sitcom, or cartoon lines right in
                the box and send them to QC Challenger.
              </p>
            </div>
            <span className="mt-5 inline-flex items-center text-sm font-bold text-rose-300">
              Submit a Quote →
            </span>
          </button>
        </div>
      </div>

      {/* Quick Utility Strip */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => onNavigate('LEADERBOARD')}
          className="flex items-center justify-between rounded-2xl border border-amber-400/20 bg-[#1A1228] p-5 text-left hover:border-amber-400/50 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-4">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-amber-400/15 text-amber-300 shrink-0">
              <Trophy className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <h3 className="font-display text-lg font-bold text-white">
                Hall of Fame & Top 3
              </h3>
              <p className="text-sm text-amber-100/70">
                First to 100 Pioneer plaque + Top 3 combined totals
              </p>
            </div>
          </div>
          <span className="text-sm font-bold text-amber-300">View →</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('RULES')}
          className="flex items-center justify-between rounded-2xl border border-amber-400/20 bg-[#1A1228] p-5 text-left hover:border-amber-400/50 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-4">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-purple-500/15 text-purple-300 shrink-0">
              <BookOpen className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <h3 className="font-display text-lg font-bold text-white">
                Official Game Rules
              </h3>
              <p className="text-sm text-amber-100/70">
                Dead-on titles (+5), actor/character/AKA (+5), 100 / 250 / 500
              </p>
            </div>
          </div>
          <span className="text-sm font-bold text-purple-300">Read →</span>
        </button>
      </div>

      {/* Two-Player Setup Modal */}
      {showTwoPlayerModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="two-player-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-amber-400/30 bg-[#1A1228] p-6 shadow-2xl">
            <h3
              id="two-player-title"
              className="font-display text-xl font-bold text-white"
            >
              Two Player Match Setup
            </h3>
            <p className="mt-1 text-sm text-amber-100/75">
              Player 1 is checked in as <strong>{playerName || 'Player 1'}</strong>.
              Enter Player 2&apos;s name below.
            </p>
            <div className="mt-4">
              <label
                htmlFor="player-two-name"
                className="block text-sm font-medium text-amber-100"
              >
                Player 2 Name
              </label>
              <input
                id="player-two-name"
                type="text"
                maxLength={32}
                value={p2Name}
                onChange={(e) => setP2Name(e.target.value)}
                className="mt-2 w-full min-h-[48px] rounded-xl border border-amber-400/25 bg-[#0D0914] px-4 text-base text-white focus:border-amber-400 focus:outline-none"
              />
            </div>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowTwoPlayerModal(false)}
                className="min-h-[44px] rounded-xl border border-white/15 px-4 text-sm font-medium text-amber-100 hover:bg-white/10 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowTwoPlayerModal(false);
                  onSelectMode('2P', p2Name.trim() || 'Player 2');
                }}
                className="qc-gold-button min-h-[44px] rounded-xl px-5 text-sm font-bold text-slate-950 cursor-pointer"
              >
                Choose Theater
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
