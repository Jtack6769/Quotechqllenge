import { useCallback, useEffect, useState } from 'react';
import { WifiOff } from 'lucide-react';
import { CURATED_QUOTES, THEATERS } from './data/quotes';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import type {
  BrowserProfile,
  GameScreen,
  JudgeResult,
  LeaderboardPayload,
  PlayerMode,
  PlayerState,
  QuoteCategory,
  QuoteRecord,
  QuoteSuggestion,
  SavedMatch,
  TheaterId,
} from './types';
import { judgeLocally } from './utils/judging';
import { soundEngine } from './utils/sound';
import {
  clearSavedMatch,
  loadLocalSuggestions,
  loadOfflineLeaderboardCache,
  loadOrInitBrowserProfile,
  loadSavedMatch,
  saveBrowserProfile,
  saveLocalSuggestions,
  saveMatchToCache,
  saveOfflineLeaderboardCache,
} from './utils/storage';
import { TopBar } from './components/TopBar';
import { MobileBottomBar } from './components/MobileBottomBar';
import { SplashView } from './components/SplashView';
import { LobbyView } from './components/LobbyView';
import { TheaterSelectView } from './components/TheaterSelectView';
import { GamePlayView } from './components/GamePlayView';
import { LeaderboardView } from './components/LeaderboardView';
import { SuggestionsView } from './components/SuggestionsView';
import { RulesView } from './components/RulesView';
import { VictoryView } from './components/VictoryView';

function suggestionToQuote(s: QuoteSuggestion): QuoteRecord {
  return {
    id: s.id,
    quoteText: s.quoteText,
    category: s.category,
    era: s.era,
    title: s.title,
    speakerCharacter: s.speakerCharacter,
    speakerActor: s.speakerActor,
    speakerAkas: s.speakerAkas,
    hints: [
      `${s.category} · ${s.era}`,
      `Title starts with "${s.title[0] ?? ''}" (${s.title.length} chars)`,
      `Community quote suggested by ${s.submittedBy}`,
    ],
    isCustomSuggestion: true,
  };
}

export default function App() {
  const isOnline = useOnlineStatus();

  const [profile, setProfile] = useState<BrowserProfile>(() =>
    loadOrInitBrowserProfile()
  );
  const [savedMatch, setSavedMatch] = useState<SavedMatch | null>(() =>
    loadSavedMatch()
  );
  const [screen, setScreen] = useState<GameScreen>('SPLASH');

  // Match setup & active state
  const [mode, setMode] = useState<PlayerMode>('1P');
  const [playerTwoName, setPlayerTwoName] = useState('Player 2');
  const [theaterId, setTheaterId] = useState<TheaterId>('indoor');
  const [targetScore, setTargetScore] = useState<100 | 250 | 500>(100);
  const [categoryFilter, setCategoryFilter] = useState<QuoteCategory | 'ALL'>(
    'ALL'
  );
  const [players, setPlayers] = useState<PlayerState[]>([]);
  const [activePlayerIndex, setActivePlayerIndex] = useState(0);
  const [roundNumber, setRoundNumber] = useState(1);
  const [usedQuoteIds, setUsedQuoteIds] = useState<string[]>([]);
  const [usedTitles, setUsedTitles] = useState<string[]>([]);
  const [currentQuote, setCurrentQuote] = useState<QuoteRecord | null>(null);
  const [loadingQuote, setLoadingQuote] = useState(false);
  const [judging, setJudging] = useState(false);
  const [lastResult, setLastResult] = useState<JudgeResult | null>(null);
  const [savedToast, setSavedToast] = useState(false);
  const [pioneerJustClaimed, setPioneerJustClaimed] = useState(false);

  // Leaderboard & Suggestions
  const [leaderboard, setLeaderboard] = useState<LeaderboardPayload>(() =>
    loadOfflineLeaderboardCache()
  );
  const [loadingLeaderboard, setLoadingLeaderboard] = useState(false);
  const [suggestions, setSuggestions] = useState<QuoteSuggestion[]>(() =>
    loadLocalSuggestions()
  );

  useEffect(() => {
    soundEngine.setEnabled(profile.soundEnabled);
  }, [profile.soundEnabled]);

  const refreshLeaderboard = useCallback(async () => {
    if (!navigator.onLine) return;
    setLoadingLeaderboard(true);
    try {
      const res = await fetch('/api/leaderboard');
      if (res.ok) {
        const data = (await res.json()) as LeaderboardPayload;
        setLeaderboard(data);
        saveOfflineLeaderboardCache(data);
      }
    } catch {
      // Offline cache remains active
    } finally {
      setLoadingLeaderboard(false);
    }
  }, []);

  const refreshSuggestions = useCallback(async () => {
    if (!navigator.onLine) return;
    try {
      const res = await fetch('/api/suggestions');
      if (res.ok) {
        const data = (await res.json()) as { suggestions: QuoteSuggestion[] };
        if (Array.isArray(data.suggestions)) {
          setSuggestions(data.suggestions);
          saveLocalSuggestions(data.suggestions);
        }
      }
    } catch {
      // Keep local cache
    }
  }, []);

  useEffect(() => {
    void refreshLeaderboard();
    void refreshSuggestions();
  }, [refreshLeaderboard, refreshSuggestions]);

  const syncLeaderboardScore = useCallback(
    async (opts: {
      playerName: string;
      pointsEarned: number;
      matchScore: number;
      theater: TheaterId;
      matchCompleted: boolean;
      won: boolean;
    }): Promise<boolean> => {
      if (!navigator.onLine) {
        // Offline Pioneer check fallback in local cache
        const cached = loadOfflineLeaderboardCache();
        let claimedLocally = false;
        if (!cached.pioneerWinner && opts.matchScore >= 100) {
          cached.pioneerWinner = {
            browserId: profile.browserId,
            name: opts.playerName,
            achievedAt: new Date().toISOString(),
            theaterId: opts.theater,
            score: opts.matchScore,
          };
          claimedLocally = true;
        }
        saveOfflineLeaderboardCache(cached);
        setLeaderboard(cached);
        return claimedLocally;
      }

      try {
        const res = await fetch('/api/leaderboard/checkin', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            browserId: profile.browserId,
            name: opts.playerName,
            pointsEarned: opts.pointsEarned,
            matchScore: opts.matchScore,
            theaterId: opts.theater,
            matchCompleted: opts.matchCompleted,
            won: opts.won,
          }),
        });
        if (res.ok) {
          const data = (await res.json()) as LeaderboardPayload & {
            pioneerJustClaimed?: boolean;
          };
          setLeaderboard({
            pioneerWinner: data.pioneerWinner,
            topThree: data.topThree,
            totalPlayers: data.totalPlayers,
          });
          saveOfflineLeaderboardCache({
            pioneerWinner: data.pioneerWinner,
            topThree: data.topThree,
            totalPlayers: data.totalPlayers,
          });
          return Boolean(data.pioneerJustClaimed);
        }
      } catch {
        // Ignore transient network errors
      }
      return false;
    },
    [profile.browserId]
  );

  const handleUpdateName = (name: string) => {
    const updated: BrowserProfile = {
      ...profile,
      playerName: name,
      isReturningVisitor: true,
      lastVisitedAt: new Date().toISOString(),
    };
    setProfile(updated);
    saveBrowserProfile(updated);
    void syncLeaderboardScore({
      playerName: name,
      pointsEarned: 0,
      matchScore: 0,
      theater: theaterId,
      matchCompleted: false,
      won: false,
    });
  };

  const pickNextQuote = useCallback(
    async (
      nextTheaterId: TheaterId,
      catFilter: QuoteCategory | 'ALL',
      alreadyUsedIds: string[],
      alreadyUsedTitles: string[],
      roundNum: number
    ) => {
      setLoadingQuote(true);
      setLastResult(null);

      // Build local pool from suggestions + curated pack
      const customPool = suggestions.map(suggestionToQuote);
      const fullPool = [...customPool, ...CURATED_QUOTES];
      const filteredPool = fullPool.filter((q) => {
        if (catFilter !== 'ALL' && q.category !== catFilter) return false;
        return !alreadyUsedIds.includes(q.id);
      });

      // Use Gemini AI every 2nd round when online, or whenever local pool is exhausted
      const shouldTryAI =
        navigator.onLine && (filteredPool.length === 0 || roundNum % 2 === 0);

      if (shouldTryAI) {
        try {
          const res = await fetch('/api/quotes/next', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              theaterId: nextTheaterId,
              excludeTitles: alreadyUsedTitles,
              preferredCategory: catFilter === 'ALL' ? undefined : catFilter,
            }),
          });
          if (res.ok) {
            const data = (await res.json()) as { quote?: QuoteRecord };
            if (data.quote) {
              setCurrentQuote(data.quote);
              setUsedQuoteIds((prev) => [...prev, data.quote!.id]);
              setUsedTitles((prev) => [...prev, data.quote!.title]);
              setLoadingQuote(false);
              return;
            }
          }
        } catch {
          // Fall back cleanly to local deck
        }
      }

      const poolToUse =
        filteredPool.length > 0
          ? filteredPool
          : fullPool.filter((q) =>
              catFilter === 'ALL' ? true : q.category === catFilter
            );

      const chosen =
        poolToUse[Math.floor(Math.random() * poolToUse.length)] ??
        CURATED_QUOTES[0];

      setCurrentQuote(chosen);
      setUsedQuoteIds((prev) => [...prev, chosen.id]);
      setUsedTitles((prev) => [...prev, chosen.title]);
      setLoadingQuote(false);
    },
    [suggestions]
  );

  const handleSelectMode = (selectedMode: PlayerMode, p2Name?: string) => {
    setMode(selectedMode);
    if (p2Name) setPlayerTwoName(p2Name);
    setScreen('THEATER_SELECT');
  };

  const handleStartMatch = (
    chosenTheaterId: TheaterId,
    catFilter: QuoteCategory | 'ALL'
  ) => {
    const config =
      THEATERS.find((t) => t.id === chosenTheaterId) ?? THEATERS[0];
    const p1Name = profile.playerName || 'Player 1';

    const initialPlayers: PlayerState[] =
      mode === '2P'
        ? [
            {
              id: 'p1',
              name: p1Name,
              score: 0,
              streak: 0,
              bestStreak: 0,
              hintsUsed: 0,
              correctTitles: 0,
              correctSpeakers: 0,
            },
            {
              id: 'p2',
              name: playerTwoName || 'Player 2',
              score: 0,
              streak: 0,
              bestStreak: 0,
              hintsUsed: 0,
              correctTitles: 0,
              correctSpeakers: 0,
            },
          ]
        : [
            {
              id: 'p1',
              name: p1Name,
              score: 0,
              streak: 0,
              bestStreak: 0,
              hintsUsed: 0,
              correctTitles: 0,
              correctSpeakers: 0,
            },
          ];

    setTheaterId(config.id);
    setTargetScore(config.targetScore);
    setCategoryFilter(catFilter);
    setPlayers(initialPlayers);
    setActivePlayerIndex(0);
    setRoundNumber(1);
    setUsedQuoteIds([]);
    setUsedTitles([]);
    setPioneerJustClaimed(false);
    setLastResult(null);
    clearSavedMatch();
    setSavedMatch(null);
    setScreen('PLAYING');

    void pickNextQuote(config.id, catFilter, [], [], 1);
  };

  const handleResumeSaved = () => {
    if (!savedMatch) {
      setScreen('LOBBY');
      return;
    }
    setMode(savedMatch.mode);
    setTheaterId(savedMatch.theaterId);
    setTargetScore(savedMatch.targetScore);
    setPlayers(savedMatch.players);
    setActivePlayerIndex(savedMatch.activePlayerIndex);
    setRoundNumber(savedMatch.roundNumber);
    setUsedQuoteIds(savedMatch.usedQuoteIds);
    setLastResult(null);
    setScreen('PLAYING');

    if (savedMatch.currentQuote) {
      setCurrentQuote(savedMatch.currentQuote);
    } else {
      void pickNextQuote(
        savedMatch.theaterId,
        'ALL',
        savedMatch.usedQuoteIds,
        [],
        savedMatch.roundNumber
      );
    }
  };

  const handleSaveMatch = () => {
    const match: SavedMatch = {
      id: `match-${Date.now()}`,
      mode,
      theaterId,
      targetScore,
      players,
      activePlayerIndex,
      roundNumber,
      usedQuoteIds,
      currentQuote,
      savedAt: new Date().toISOString(),
    };
    saveMatchToCache(match);
    setSavedMatch(match);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2200);
  };

  const handleNewGame = () => {
    clearSavedMatch();
    setSavedMatch(null);
    setLastResult(null);
    setScreen('LOBBY');
  };

  const handleSubmitGuess = async (userTitle: string, userSpeaker: string) => {
    if (!currentQuote || judging) return;
    setJudging(true);

    let result = judgeLocally(userTitle, userSpeaker, currentQuote);

    // If online and either field has a guess that didn't pass local match, verify via Gemini AI
    const needsAiTitle = Boolean(userTitle.trim()) && !result.titleCorrect;
    const needsAiSpeaker = Boolean(userSpeaker.trim()) && !result.speakerCorrect;

    if (navigator.onLine && (needsAiTitle || needsAiSpeaker)) {
      try {
        const res = await fetch('/api/quotes/judge', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            quoteText: currentQuote.quoteText,
            canonicalTitle: currentQuote.title,
            titleAliases: currentQuote.titleAliases ?? [],
            speakerCharacter: currentQuote.speakerCharacter,
            speakerActor: currentQuote.speakerActor,
            speakerAkas: currentQuote.speakerAkas,
            userTitle,
            userSpeaker,
          }),
        });
        if (res.ok) {
          const aiResult = (await res.json()) as JudgeResult;
          // Preserve local passes so AI never downgrades an exact deterministic hit
          const titleCorrect = result.titleCorrect || aiResult.titleCorrect;
          const speakerCorrect =
            result.speakerCorrect || aiResult.speakerCorrect;
          const titlePoints = titleCorrect ? 5 : 0;
          const speakerPoints = speakerCorrect ? 5 : 0;
          result = {
            titleCorrect,
            speakerCorrect,
            titlePoints,
            speakerPoints,
            totalEarned: titlePoints + speakerPoints,
            feedback: aiResult.feedback,
            judgedBy: 'ai',
          };
        }
      } catch {
        // Keep local result
      }
    }

    setJudging(false);
    setLastResult(result);

    if (result.totalEarned === 10) {
      soundEngine.playBullseye();
    } else if (result.totalEarned === 5) {
      soundEngine.playPartialHit();
    } else {
      soundEngine.playMiss();
    }

    // Update active player stats
    const updatedPlayers = players.map((p, idx) => {
      if (idx !== activePlayerIndex) return p;
      const nextScore = p.score + result.totalEarned;
      const nextStreak = result.totalEarned > 0 ? p.streak + 1 : 0;
      return {
        ...p,
        score: nextScore,
        streak: nextStreak,
        bestStreak: Math.max(p.bestStreak, nextStreak),
        correctTitles: p.correctTitles + (result.titleCorrect ? 1 : 0),
        correctSpeakers: p.correctSpeakers + (result.speakerCorrect ? 1 : 0),
      };
    });
    setPlayers(updatedPlayers);

    const activeUpdated = updatedPlayers[activePlayerIndex];
    const reachedTarget = activeUpdated.score >= targetScore;

    // Update browser profile & combined leaderboard when Player 1 (browser owner) scores
    if (activePlayerIndex === 0) {
      const nextProfile: BrowserProfile = {
        ...profile,
        totalCombinedPoints:
          profile.totalCombinedPoints + result.totalEarned,
        gamesPlayed: profile.gamesPlayed + (reachedTarget ? 1 : 0),
        gamesWon: profile.gamesWon + (reachedTarget ? 1 : 0),
        bestStreak: Math.max(profile.bestStreak, activeUpdated.bestStreak),
        lastVisitedAt: new Date().toISOString(),
      };
      setProfile(nextProfile);
      saveBrowserProfile(nextProfile);

      const claimed = await syncLeaderboardScore({
        playerName: activeUpdated.name,
        pointsEarned: result.totalEarned,
        matchScore: activeUpdated.score,
        theater: theaterId,
        matchCompleted: reachedTarget,
        won: reachedTarget,
      });
      if (claimed) setPioneerJustClaimed(true);
    } else if (reachedTarget) {
      // In 2P mode, if P2 wins, still sync P1's game completion
      const claimed = await syncLeaderboardScore({
        playerName: activeUpdated.name,
        pointsEarned: 0,
        matchScore: activeUpdated.score,
        theater: theaterId,
        matchCompleted: true,
        won: false,
      });
      if (claimed) setPioneerJustClaimed(true);
    }

    if (reachedTarget) {
      soundEngine.playVictory();
      clearSavedMatch();
      setSavedMatch(null);
      setTimeout(() => {
        setScreen('VICTORY');
      }, 950);
    }
  };

  const handleNextQuote = () => {
    const nextIdx =
      mode === '2P' ? (activePlayerIndex + 1) % players.length : 0;
    const nextRound = roundNumber + 1;
    setActivePlayerIndex(nextIdx);
    setRoundNumber(nextRound);
    void pickNextQuote(
      theaterId,
      categoryFilter,
      usedQuoteIds,
      usedTitles,
      nextRound
    );
  };

  const handleUseHint = () => {
    soundEngine.playHint();
    setPlayers((prev) =>
      prev.map((p, idx) =>
        idx === activePlayerIndex ? { ...p, hintsUsed: p.hintsUsed + 1 } : p
      )
    );
  };

  const handleToggleSound = () => {
    const next = !profile.soundEnabled;
    const updated = { ...profile, soundEnabled: next };
    setProfile(updated);
    saveBrowserProfile(updated);
    soundEngine.setEnabled(next);
  };

  const handleSubmitSuggestion = async (payload: {
    quoteText: string;
    category: QuoteCategory;
    era: string;
    title: string;
    speakerCharacter: string;
    speakerActor: string;
    speakerAkas: string[];
  }): Promise<QuoteSuggestion | null> => {
    const submittedBy = profile.playerName || 'Challenger';
    if (navigator.onLine) {
      try {
        const res = await fetch('/api/suggestions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...payload, submittedBy }),
        });
        if (res.ok) {
          const data = (await res.json()) as { suggestion: QuoteSuggestion };
          const next = [data.suggestion, ...suggestions];
          setSuggestions(next);
          saveLocalSuggestions(next);
          return data.suggestion;
        }
      } catch {
        // Fallback to local save below
      }
    }

    const localSug: QuoteSuggestion = {
      id: `local-sug-${Date.now()}`,
      ...payload,
      submittedBy,
      createdAt: new Date().toISOString(),
    };
    const next = [localSug, ...suggestions];
    setSuggestions(next);
    saveLocalSuggestions(next);
    return localSug;
  };

  return (
    <div className="min-h-screen bg-[#0D0914] text-amber-50 flex flex-col">
      <TopBar
        currentScreen={screen}
        hasSavedMatch={Boolean(savedMatch)}
        onNavigate={(target) => {
          if (target === 'LEADERBOARD') void refreshLeaderboard();
          setScreen(target);
        }}
        onQuickPlay={() => {
          if (savedMatch) {
            handleResumeSaved();
          } else {
            setScreen('LOBBY');
          }
        }}
      />

      {!isOnline && (
        <div
          role="status"
          className="border-b border-amber-400/25 bg-amber-500/15 px-4 py-2 text-center text-xs font-medium text-amber-200"
        >
          <span className="inline-flex items-center gap-2">
            <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
            Offline Mode — Playing from cached quotes & local progress
          </span>
        </div>
      )}

      <main className="flex-1">
        {screen === 'SPLASH' && (
          <SplashView
            profile={profile}
            savedMatch={savedMatch}
            onUpdateName={handleUpdateName}
            onEnterLobby={() => setScreen('LOBBY')}
            onResumeSaved={handleResumeSaved}
            onStartNewGame={handleNewGame}
            onNavigate={(target) => {
              if (target === 'LEADERBOARD') void refreshLeaderboard();
              setScreen(target);
            }}
          />
        )}

        {screen === 'LOBBY' && (
          <LobbyView
            playerName={profile.playerName}
            hasSavedMatch={Boolean(savedMatch)}
            onSelectMode={handleSelectMode}
            onResumeSaved={handleResumeSaved}
            onNavigate={(target) => {
              if (target === 'LEADERBOARD') void refreshLeaderboard();
              setScreen(target);
            }}
          />
        )}

        {screen === 'THEATER_SELECT' && (
          <TheaterSelectView
            mode={mode}
            playerNames={
              mode === '2P'
                ? [profile.playerName || 'Player 1', playerTwoName || 'Player 2']
                : [profile.playerName || 'Player 1']
            }
            onBack={() => setScreen('LOBBY')}
            onStartMatch={handleStartMatch}
          />
        )}

        {screen === 'PLAYING' && (
          <GamePlayView
            mode={mode}
            theaterId={theaterId}
            targetScore={targetScore}
            players={players}
            activePlayerIndex={activePlayerIndex}
            roundNumber={roundNumber}
            currentQuote={currentQuote}
            loadingQuote={loadingQuote}
            judging={judging}
            lastResult={lastResult}
            soundEnabled={profile.soundEnabled}
            savedToast={savedToast}
            onToggleSound={handleToggleSound}
            onSaveMatch={handleSaveMatch}
            onNewGame={handleNewGame}
            onBackToLobby={() => setScreen('LOBBY')}
            onSubmitGuess={handleSubmitGuess}
            onNextQuote={handleNextQuote}
            onUseHint={handleUseHint}
          />
        )}

        {screen === 'VICTORY' && (
          <VictoryView
            mode={mode}
            theaterId={theaterId}
            targetScore={targetScore}
            players={players}
            pioneerJustClaimed={pioneerJustClaimed}
            onPlayAgain={() => handleStartMatch(theaterId, categoryFilter)}
            onViewLeaderboard={() => {
              void refreshLeaderboard();
              setScreen('LEADERBOARD');
            }}
            onBackToLobby={() => setScreen('LOBBY')}
          />
        )}

        {screen === 'LEADERBOARD' && (
          <LeaderboardView
            leaderboard={leaderboard}
            profile={profile}
            loading={loadingLeaderboard}
            onBack={() => setScreen('LOBBY')}
            onPlayNow={() => setScreen('LOBBY')}
          />
        )}

        {screen === 'SUGGESTIONS' && (
          <SuggestionsView
            playerName={profile.playerName}
            suggestions={suggestions}
            onSubmitSuggestion={handleSubmitSuggestion}
            onBack={() => setScreen('LOBBY')}
          />
        )}

        {screen === 'RULES' && (
          <RulesView
            onBack={() => setScreen('LOBBY')}
            onPlay={() => setScreen('LOBBY')}
          />
        )}
      </main>

      <MobileBottomBar
        currentScreen={screen}
        onNavigate={(target) => {
          if (target === 'LEADERBOARD') void refreshLeaderboard();
          setScreen(target);
        }}
      />
    </div>
  );
}
