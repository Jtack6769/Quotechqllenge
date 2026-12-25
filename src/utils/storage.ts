import type {
  BrowserProfile,
  LeaderboardPayload,
  QuoteSuggestion,
  SavedMatch,
} from '../types';

const PROFILE_KEY = 'qc_browser_profile_v1';
const SAVED_MATCH_KEY = 'qc_saved_match_v1';
const LEADERBOARD_CACHE_KEY = 'qc_leaderboard_cache_v1';
const SUGGESTIONS_CACHE_KEY = 'qc_suggestions_cache_v1';

function makeBrowserId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `qc-${crypto.randomUUID()}`;
  }
  return `qc-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function loadOrInitBrowserProfile(): BrowserProfile {
  const now = new Date().toISOString();
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<BrowserProfile>;
      const profile: BrowserProfile = {
        browserId: parsed.browserId || makeBrowserId(),
        playerName: parsed.playerName || '',
        totalCombinedPoints: Number(parsed.totalCombinedPoints) || 0,
        gamesPlayed: Number(parsed.gamesPlayed) || 0,
        gamesWon: Number(parsed.gamesWon) || 0,
        bestStreak: Number(parsed.bestStreak) || 0,
        soundEnabled: parsed.soundEnabled !== false,
        isReturningVisitor: Boolean(parsed.playerName),
        lastVisitedAt: now,
      };
      localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
      return profile;
    }
  } catch {
    // Ignore storage read errors
  }

  const fresh: BrowserProfile = {
    browserId: makeBrowserId(),
    playerName: '',
    totalCombinedPoints: 0,
    gamesPlayed: 0,
    gamesWon: 0,
    bestStreak: 0,
    soundEnabled: true,
    isReturningVisitor: false,
    lastVisitedAt: now,
  };
  saveBrowserProfile(fresh);
  return fresh;
}

export function saveBrowserProfile(profile: BrowserProfile): void {
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore quota errors
  }
}

export function loadSavedMatch(): SavedMatch | null {
  try {
    const raw = localStorage.getItem(SAVED_MATCH_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as SavedMatch;
  } catch {
    return null;
  }
}

export function saveMatchToCache(match: SavedMatch): void {
  try {
    localStorage.setItem(SAVED_MATCH_KEY, JSON.stringify(match));
  } catch {
    // Ignore quota errors
  }
}

export function clearSavedMatch(): void {
  try {
    localStorage.removeItem(SAVED_MATCH_KEY);
  } catch {
    // Ignore errors
  }
}

export function loadOfflineLeaderboardCache(): LeaderboardPayload {
  try {
    const raw = localStorage.getItem(LEADERBOARD_CACHE_KEY);
    if (raw) {
      return JSON.parse(raw) as LeaderboardPayload;
    }
  } catch {
    // Ignore
  }
  return { pioneerWinner: null, topThree: [], totalPlayers: 0 };
}

export function saveOfflineLeaderboardCache(payload: LeaderboardPayload): void {
  try {
    localStorage.setItem(LEADERBOARD_CACHE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore
  }
}

export function loadLocalSuggestions(): QuoteSuggestion[] {
  try {
    const raw = localStorage.getItem(SUGGESTIONS_CACHE_KEY);
    if (raw) {
      return JSON.parse(raw) as QuoteSuggestion[];
    }
  } catch {
    // Ignore
  }
  return [];
}

export function saveLocalSuggestions(items: QuoteSuggestion[]): void {
  try {
    localStorage.setItem(SUGGESTIONS_CACHE_KEY, JSON.stringify(items));
  } catch {
    // Ignore
  }
}
