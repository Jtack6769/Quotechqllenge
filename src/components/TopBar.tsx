import React from 'react';
import type { GameScreen } from '../types';
import { PWAInstallButton } from './PWAInstallButton';

interface TopBarProps {
  currentScreen: GameScreen;
  hasSavedMatch: boolean;
  onNavigate: (screen: GameScreen) => void;
  onQuickPlay: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  currentScreen,
  hasSavedMatch,
  onNavigate,
  onQuickPlay,
}) => {
  const navItems: { label: string; screen: GameScreen }[] = [
    { label: 'Lobby', screen: 'LOBBY' },
    { label: 'Leaderboard', screen: 'LEADERBOARD' },
    { label: 'Suggestions', screen: 'SUGGESTIONS' },
    { label: 'Rules', screen: 'RULES' },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-amber-400/15 bg-[#0D0914]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3 sm:px-6">
        <button
          type="button"
          onClick={() => onNavigate('SPLASH')}
          className="font-display text-lg font-extrabold tracking-tight text-amber-300 hover:text-amber-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Quote Challenge
        </button>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-amber-100/75"
        >
          {navItems.map((item) => {
            const active = currentScreen === item.screen;
            return (
              <button
                key={item.screen}
                type="button"
                onClick={() => onNavigate(item.screen)}
                className={`min-h-[40px] border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'border-amber-400 text-amber-300'
                    : 'border-transparent hover:border-amber-400/40 hover:text-amber-100'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <PWAInstallButton variant="topbar" />
          {currentScreen !== 'PLAYING' && (
            <button
              type="button"
              onClick={onQuickPlay}
              className="qc-gold-button inline-flex min-h-[40px] items-center justify-center rounded-lg px-4 py-2 text-xs font-bold text-slate-950 transition-transform active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
            >
              {hasSavedMatch ? 'Resume Game' : 'Play Now'}
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
