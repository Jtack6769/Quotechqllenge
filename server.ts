import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.resolve(__dirname, 'data');
const STORE_PATH = path.join(DATA_DIR, 'quote-challenge-store.json');

interface PioneerWinner {
  browserId: string;
  name: string;
  achievedAt: string;
  theaterId: string;
  score: number;
}

interface CombinedLeaderEntry {
  browserId: string;
  name: string;
  combinedPoints: number;
  gamesPlayed: number;
  wins: number;
  lastPlayedAt: string;
}

interface QuoteSuggestion {
  id: string;
  quoteText: string;
  category: 'Movie' | 'TV' | 'Sitcom' | 'Cartoon';
  era: string;
  title: string;
  speakerCharacter: string;
  speakerActor: string;
  speakerAkas: string[];
  submittedBy: string;
  createdAt: string;
}

interface StoreData {
  pioneerWinner: PioneerWinner | null;
  leaders: CombinedLeaderEntry[];
  suggestions: QuoteSuggestion[];
}

function readStore(): StoreData {
  try {
    if (!fs.existsSync(STORE_PATH)) {
      return { pioneerWinner: null, leaders: [], suggestions: [] };
    }
    const raw = fs.readFileSync(STORE_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<StoreData>;
    return {
      pioneerWinner: parsed.pioneerWinner ?? null,
      leaders: Array.isArray(parsed.leaders) ? parsed.leaders : [],
      suggestions: Array.isArray(parsed.suggestions) ? parsed.suggestions : [],
    };
  } catch {
    return { pioneerWinner: null, leaders: [], suggestions: [] };
  }
}

function writeStore(data: StoreData): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(STORE_PATH, JSON.stringify(data, null, 2), 'utf-8');
}

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Leaderboard: Pioneer #1 (locked forever) + Top 3 Combined Scorers
  app.get('/api/leaderboard', (_req, res) => {
    const store = readStore();
    const sorted = [...store.leaders].sort(
      (a, b) => b.combinedPoints - a.combinedPoints
    );
    res.json({
      pioneerWinner: store.pioneerWinner,
      topThree: sorted.slice(0, 3),
      totalPlayers: sorted.length,
    });
  });

  app.post('/api/leaderboard/checkin', (req, res) => {
    const body = req.body as {
      browserId?: string;
      name?: string;
      pointsEarned?: number;
      matchScore?: number;
      theaterId?: string;
      matchCompleted?: boolean;
      won?: boolean;
    };

    const browserId = String(body.browserId ?? '').trim().slice(0, 80);
    const name = String(body.name ?? '').trim().slice(0, 40) || 'Challenger';
    const pointsEarned = Math.max(0, Math.min(1000, Number(body.pointsEarned) || 0));
    const matchScore = Math.max(0, Math.min(2000, Number(body.matchScore) || 0));
    const theaterId = String(body.theaterId ?? 'indoor').slice(0, 40);

    if (!browserId) {
      res.status(400).json({ error: 'browserId is required' });
      return;
    }

    const store = readStore();
    const now = new Date().toISOString();

    let existing = store.leaders.find((entry) => entry.browserId === browserId);
    if (!existing) {
      existing = {
        browserId,
        name,
        combinedPoints: 0,
        gamesPlayed: 0,
        wins: 0,
        lastPlayedAt: now,
      };
      store.leaders.push(existing);
    }

    existing.name = name;
    existing.combinedPoints += pointsEarned;
    existing.lastPlayedAt = now;
    if (body.matchCompleted) {
      existing.gamesPlayed += 1;
      if (body.won) {
        existing.wins += 1;
      }
    }

    let pioneerJustClaimed = false;
    // First person to ever hit 100 goes up forever!
    if (!store.pioneerWinner && matchScore >= 100) {
      store.pioneerWinner = {
        browserId,
        name,
        achievedAt: now,
        theaterId,
        score: matchScore,
      };
      pioneerJustClaimed = true;
    }

    writeStore(store);

    const sorted = [...store.leaders].sort(
      (a, b) => b.combinedPoints - a.combinedPoints
    );
    res.json({
      pioneerWinner: store.pioneerWinner,
      pioneerJustClaimed,
      topThree: sorted.slice(0, 3),
      totalPlayers: sorted.length,
      playerEntry: existing,
    });
  });

  // Suggestions Box (persisted + custom playable pool)
  app.get('/api/suggestions', (_req, res) => {
    const store = readStore();
    res.json({ suggestions: store.suggestions.slice(0, 50) });
  });

  app.post('/api/suggestions', (req, res) => {
    const body = req.body as Partial<QuoteSuggestion>;
    const quoteText = String(body.quoteText ?? '').trim().slice(0, 280);
    const title = String(body.title ?? '').trim().slice(0, 120);
    const speakerCharacter = String(body.speakerCharacter ?? '').trim().slice(0, 100);
    const speakerActor = String(body.speakerActor ?? '').trim().slice(0, 100);
    const era = String(body.era ?? 'Classic').trim().slice(0, 60);
    const submittedBy = String(body.submittedBy ?? 'Challenger').trim().slice(0, 40);
    const validCategories = ['Movie', 'TV', 'Sitcom', 'Cartoon'] as const;
    const category = validCategories.includes(body.category as typeof validCategories[number])
      ? (body.category as QuoteSuggestion['category'])
      : 'Movie';

    if (!quoteText || !title || (!speakerCharacter && !speakerActor)) {
      res.status(400).json({
        error: 'Quote line, show/movie title, and who said it are required.',
      });
      return;
    }

    const speakerAkas = Array.isArray(body.speakerAkas)
      ? body.speakerAkas
          .map((s) => String(s).trim().slice(0, 80))
          .filter(Boolean)
          .slice(0, 6)
      : [];

    const suggestion: QuoteSuggestion = {
      id: `sug-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      quoteText,
      category,
      era,
      title,
      speakerCharacter: speakerCharacter || speakerActor,
      speakerActor: speakerActor || speakerCharacter,
      speakerAkas,
      submittedBy,
      createdAt: new Date().toISOString(),
    };

    const store = readStore();
    store.suggestions.unshift(suggestion);
    store.suggestions = store.suggestions.slice(0, 100);
    writeStore(store);

    res.status(201).json({ suggestion });
  });

  // Gemini AI Quote Generator
  app.post('/api/quotes/next', async (req, res) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured on the server.',
      });
      return;
    }

    const body = req.body as {
      theaterId?: string;
      excludeTitles?: string[];
      preferredCategory?: string;
    };

    const theaterId = body.theaterId ?? 'indoor';
    const excludeTitles = Array.isArray(body.excludeTitles)
      ? body.excludeTitles.slice(-40)
      : [];

    const theaterFlavor =
      theaterId === 'out-of-this-world'
        ? 'Lean slightly toward iconic sci-fi, space, animation, and legendary cult movies/TV shows, mixed with classic trivia.'
        : theaterId === 'drive-in'
          ? 'Mix famous retro classics, 70s-90s blockbusters, sitcom catchphrases, and memorable cartoon lines.'
          : 'Pick widely recognizable, crowd-pleasing quotes across Movies, Television, Sitcoms, and Cartoons.';

    const categoryNote = body.preferredCategory
      ? `Focus on category: ${body.preferredCategory}.`
      : 'Vary freely between Movie, TV, Sitcom, and Cartoon.';

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Generate 1 famous, real, verifiable spoken quote for the trivia game Quote Challenge.
${theaterFlavor}
${categoryNote}
Do NOT repeat any of these titles: ${excludeTitles.join(', ') || 'None'}.
Make sure the quote does NOT contain the title inside the quote itself, and is genuinely spoken by one identifiable character/actor.`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              quoteText: {
                type: Type.STRING,
                description: 'The exact famous spoken line without attribution.',
              },
              category: {
                type: Type.STRING,
                description: 'One of: Movie, TV, Sitcom, Cartoon',
              },
              era: {
                type: Type.STRING,
                description: 'Short release year or decade and genre, e.g. "1985 Sci-Fi Comedy"',
              },
              title: {
                type: Type.STRING,
                description: 'Canonical exact title of the movie, TV show, sitcom, or cartoon.',
              },
              titleAliases: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Strict official alternate titles if any (e.g. without subtitle).',
              },
              speakerCharacter: {
                type: Type.STRING,
                description: 'Primary character name who said the quote.',
              },
              speakerActor: {
                type: Type.STRING,
                description: 'Real-life actor or voice actor who delivered the line.',
              },
              speakerAkas: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Well-known nicknames, aliases, or shortened names for this speaker.',
              },
              hints: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description:
                  'Exactly 3 progressive hints: [0] Category & era/premise without naming show, [1] Word count or letter clue for title, [2] Clue about the character or actor without giving full name.',
              },
            },
            required: [
              'quoteText',
              'category',
              'era',
              'title',
              'speakerCharacter',
              'speakerActor',
              'speakerAkas',
              'hints',
            ],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim()) as {
        quoteText?: string;
        category?: string;
        era?: string;
        title?: string;
        titleAliases?: string[];
        speakerCharacter?: string;
        speakerActor?: string;
        speakerAkas?: string[];
        hints?: string[];
      };

      if (!parsed.quoteText || !parsed.title || !parsed.speakerCharacter) {
        res.status(502).json({ error: 'Incomplete quote returned by AI.' });
        return;
      }

      const validCategories = ['Movie', 'TV', 'Sitcom', 'Cartoon'] as const;
      const category = validCategories.includes(
        parsed.category as typeof validCategories[number]
      )
        ? (parsed.category as 'Movie' | 'TV' | 'Sitcom' | 'Cartoon')
        : 'Movie';

      const hints: [string, string, string] = [
        parsed.hints?.[0] || `${category} · ${parsed.era || 'Classic'}`,
        parsed.hints?.[1] || `Starts with "${parsed.title[0]}"`,
        parsed.hints?.[2] || `Known for playing a memorable role in ${parsed.era || 'this title'}`,
      ];

      res.json({
        quote: {
          id: `ai-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          quoteText: parsed.quoteText,
          category,
          era: parsed.era || 'Classic',
          title: parsed.title,
          titleAliases: Array.isArray(parsed.titleAliases) ? parsed.titleAliases : [],
          speakerCharacter: parsed.speakerCharacter,
          speakerActor: parsed.speakerActor || parsed.speakerCharacter,
          speakerAkas: Array.isArray(parsed.speakerAkas) ? parsed.speakerAkas : [],
          hints,
        },
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to generate quote';
      res.status(500).json({ error: message });
    }
  });

  // Gemini AI Answer Judge (Strict dead-on Title + Flexible Character/Actor/AKA Speaker)
  app.post('/api/quotes/judge', async (req, res) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured on the server.',
      });
      return;
    }

    const body = req.body as {
      quoteText?: string;
      canonicalTitle?: string;
      titleAliases?: string[];
      speakerCharacter?: string;
      speakerActor?: string;
      speakerAkas?: string[];
      userTitle?: string;
      userSpeaker?: string;
    };

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `You are the official referee for the trivia game "Quote Challenge".
Quote: "${body.quoteText ?? ''}"
Canonical Title: "${body.canonicalTitle ?? ''}" (Official aliases: ${(body.titleAliases ?? []).join(', ') || 'none'})
Canonical Character: "${body.speakerCharacter ?? ''}"
Real-Life Actor / Voice Actor: "${body.speakerActor ?? ''}"
Known AKAs: ${(body.speakerAkas ?? []).join(', ') || 'none'}

Player's Title Guess: "${body.userTitle ?? ''}"
Player's Speaker Guess: "${body.userSpeaker ?? ''}"

Judging Rules:
1. TITLE RULE (DEAD ON): The title guess must be dead on for the actual movie/show/sitcom/cartoon title. Minor punctuation, capitalization, "&" vs "and", or omitting a leading "The"/"A" when exact is okay, and tiny 1-letter typos are okay, BUT wrong sequels, vague descriptions, or partial wrong words are FALSE. Empty guess is FALSE.
2. SPEAKER RULE (FLEXIBLE): The "who said it" guess is TRUE if it matches the character's name (first/last/full if unambiguous), the real-life actor or voice actor's name, OR a well-known AKA / nickname / alias for that character or actor in that show. Empty guess is FALSE.
3. Give a short, fun 1-sentence referee note.`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              titleCorrect: { type: Type.BOOLEAN },
              speakerCorrect: { type: Type.BOOLEAN },
              feedback: { type: Type.STRING },
            },
            required: ['titleCorrect', 'speakerCorrect', 'feedback'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim()) as {
        titleCorrect?: boolean;
        speakerCorrect?: boolean;
        feedback?: string;
      };

      const titleCorrect = Boolean(parsed.titleCorrect);
      const speakerCorrect = Boolean(parsed.speakerCorrect);
      const titlePoints = titleCorrect ? 5 : 0;
      const speakerPoints = speakerCorrect ? 5 : 0;

      res.json({
        titleCorrect,
        speakerCorrect,
        titlePoints,
        speakerPoints,
        totalEarned: titlePoints + speakerPoints,
        feedback:
          parsed.feedback ||
          (titleCorrect && speakerCorrect
            ? 'Dead on! Clean sweep for +10 points.'
            : titleCorrect || speakerCorrect
              ? 'Halfway there — +5 points on the board!'
              : 'Not quite this time — keep rolling!'),
        judgedBy: 'ai',
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Judging error';
      res.status(500).json({ error: message });
    }
  });

  const httpServer = http.createServer(app);

  if (process.env.NODE_ENV !== 'production') {
    const hmrDisabled = process.env.DISABLE_HMR === 'true';
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: hmrDisabled ? false : { server: httpServer },
        watch: hmrDisabled ? null : {},
      },
      appType: 'spa',
    });
    if (hmrDisabled) {
      app.get('/@vite/client', (_req, res) => {
        res.type('application/javascript').send(`
const sheetsMap = new Map();
export function updateStyle(id, content) {
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement('style');
    style.setAttribute('type', 'text/css');
    style.setAttribute('data-vite-dev-id', id);
    style.textContent = content;
    document.head.appendChild(style);
    sheetsMap.set(id, style);
  } else {
    style.textContent = content;
  }
}
export function removeStyle(id) {
  const style = sheetsMap.get(id);
  if (style) {
    document.head.removeChild(style);
    sheetsMap.delete(id);
  }
}
export function createHotContext() {
  return {
    accept() {},
    acceptExports() {},
    dispose() {},
    prune() {},
    invalidate() {},
    decline() {},
    on() {},
    off() {},
    send() {},
    data: {},
  };
}
export const injectQuery = (id) => id;
export class ErrorOverlay extends HTMLElement {}
`);
      });
    }
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  httpServer.listen(port, '0.0.0.0', () => {
    console.log(`Quote Challenge server running on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Quote Challenge server:', err);
  process.exit(1);
});
