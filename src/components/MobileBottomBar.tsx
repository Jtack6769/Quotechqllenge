import React from 'react';
import { Clapperboard, Trophy, MessageSquarePlus, BookOpen } from 'lucide-react';
import type { GameScreen } from '../types';

interface MobileBottomBarProps {
  currentScreen: GameScreen;
  onNavigate: (screen: GameScreen) => void;
}

export const MobileBottomBar: React.FC<MobileBottomBarProps> = ({
  currentScreen,
  onNavigate,
}) => {
  const tabs: {
    label: string;
    screen: GameScreen;
    icon: React.ReactNode;
  }[] = [
    {
      label: 'Lobby',
      screen: 'LOBBY',
      icon: <Clapperboard className="h-5 w-5" aria-hidden="true" />,
    },
    {
      label: 'Leaders',
      screen: 'LEADERBOARD',
      icon: <Trophy className="h-5 w-5" aria-hidden="true" />,
    },
    {
      label: 'Suggest',
      screen: 'SUGGESTIONS',
      icon: <MessageSquarePlus className="h-5 w-5" aria-hidden="true" />,
    },
    {
      label: 'Rules',
      screen: 'RULES',
      icon: <BookOpen className="h-5 w-5" aria-hidden="true" />,
    },
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-amber-400/20 bg-[#0D0914]/95 backdrop-blur-md md:hidden"
    >
      <div className="grid h-14 grid-cols-4 items-center">
        {tabs.map((tab) => {
          const active = currentScreen === tab.screen;
          return (
            <button
              key={tab.screen}
              type="button"
              onClick={() => onNavigate(tab.screen)}
              className={`flex h-full flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors cursor-pointer ${
                active ? 'text-amber-300' : 'text-amber-100/65 hover:text-amber-100'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
