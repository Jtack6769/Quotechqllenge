export type QuoteCategory = 'Movie' | 'TV' | 'Sitcom' | 'Cartoon';

export type TheaterId = 'indoor' | 'drive-in' | 'out-of-this-world';

export type PlayerMode = '1P' | '2P';

export type GameScreen =
  | 'SPLASH'
  | 'LOBBY'
  | 'THEATER_SELECT'
  | 'PLAYING'
  | 'VICTORY'
  | 'LEADERBOARD'
  | 'SUGGESTIONS'
  | 'RULES';

export interface TheaterConfig {
  id: TheaterId;
  name: string;
  targetScore: 100 | 250 | 500;
  difficultyLabel: string;
  subtitle: string;
  description: string;
  backdropImage: string;
  accentHex: string;
  badgeText: string;
}

export interface QuoteRecord {
  id: string;
  quoteText: string;
  category: QuoteCategory;
  era: string;
  title: string;
  titleAliases?: string[];
  speakerCharacter: string;
  speakerActor: string;
  speakerAkas: string[];
  hints: [string, string, string];
  isCustomSuggestion?: boolean;
}

export interface PlayerState {
  id: string;
  name: string;
  score: number;
  streak: number;
  bestStreak: number;
  hintsUsed: number;
  correctTitles: number;
  correctSpeakers: number;
}

export interface SavedMatch {
  id: string;
  mode: PlayerMode;
  theaterId: TheaterId;
  targetScore: 100 | 250 | 500;
  players: PlayerState[];
  activePlayerIndex: number;
  roundNumber: number;
  usedQuoteIds: string[];
  currentQuote: QuoteRecord | null;
  savedAt: string;
}

export interface BrowserProfile {
  browserId: string;
  playerName: string;
  totalCombinedPoints: number;
  gamesPlayed: number;
  gamesWon: number;
  bestStreak: number;
  soundEnabled: boolean;
  isReturningVisitor: boolean;
  lastVisitedAt: string;
}

export interface PioneerWinner {
  browserId: string;
  name: string;
  achievedAt: string;
  theaterId: TheaterId;
  score: number;
}

export interface CombinedLeaderEntry {
  browserId: string;
  name: string;
  combinedPoints: number;
  gamesPlayed: number;
  wins: number;
  lastPlayedAt: string;
}

export interface LeaderboardPayload {
  pioneerWinner: PioneerWinner | null;
  topThree: CombinedLeaderEntry[];
  totalPlayers: number;
}

export interface JudgeResult {
  titleCorrect: boolean;
  speakerCorrect: boolean;
  titlePoints: number;
  speakerPoints: number;
  totalEarned: number;
  feedback: string;
  judgedBy: 'local' | 'ai';
}

export interface QuoteSuggestion {
  id: string;
  quoteText: string;
  category: QuoteCategory;
  era: string;
  title: string;
  speakerCharacter: string;
  speakerActor: string;
  speakerAkas: string[];
  submittedBy: string;
  createdAt: string;
}
