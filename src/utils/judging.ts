import type { JudgeResult, QuoteRecord } from '../types';

export function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/['’`]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function stripLeadingArticle(normalized: string): string {
  return normalized.replace(/^(the|a|an)\s+/, '').trim();
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () =>
    Array(n + 1).fill(0)
  );
  for (let i = 0; i <= m; i += 1) dp[i][0] = i;
  for (let j = 0; j <= n; j += 1) dp[0][j] = j;
  for (let i = 1; i <= m; i += 1) {
    for (let j = 1; j <= n; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
    }
  }
  return dp[m][n];
}

export function isTitleDeadOn(guess: string, quote: QuoteRecord): boolean {
  const normGuess = normalizeText(guess);
  if (!normGuess) return false;

  const candidates = [quote.title, ...(quote.titleAliases ?? [])];
  const guessNoArticle = stripLeadingArticle(normGuess);

  for (const candidate of candidates) {
    const normCand = normalizeText(candidate);
    const candNoArticle = stripLeadingArticle(normCand);
    if (normGuess === normCand || guessNoArticle === candNoArticle) {
      return true;
    }
    // Allow at most 1-character typo on titles >= 6 chars
    if (
      candNoArticle.length >= 6 &&
      levenshtein(guessNoArticle, candNoArticle) <= 1
    ) {
      return true;
    }
  }

  return false;
}

export function isSpeakerMatch(guess: string, quote: QuoteRecord): boolean {
  const normGuess = normalizeText(guess);
  if (!normGuess || normGuess.length < 2) return false;

  const accepted = [
    quote.speakerCharacter,
    quote.speakerActor,
    ...quote.speakerAkas,
  ]
    .map(normalizeText)
    .filter(Boolean);

  for (const target of accepted) {
    if (normGuess === target) return true;
    if (target.length >= 5 && levenshtein(normGuess, target) <= 1) return true;

    // Allow matching last name or distinct first name if >= 4 chars
    const parts = target.split(' ').filter((p) => p.length >= 4);
    if (parts.some((part) => normGuess === part)) {
      return true;
    }
  }

  return false;
}

export function judgeLocally(
  userTitle: string,
  userSpeaker: string,
  quote: QuoteRecord
): JudgeResult {
  const titleCorrect = isTitleDeadOn(userTitle, quote);
  const speakerCorrect = isSpeakerMatch(userSpeaker, quote);
  const titlePoints = titleCorrect ? 5 : 0;
  const speakerPoints = speakerCorrect ? 5 : 0;
  const totalEarned = titlePoints + speakerPoints;

  let feedback = 'Not quite this time — check the reveal below!';
  if (titleCorrect && speakerCorrect) {
    feedback = 'Dead on! Nailed both the title and who said it for +10!';
  } else if (titleCorrect) {
    feedback = 'Dead on with the title (+5 pts)! Missed who said it.';
  } else if (speakerCorrect) {
    feedback = 'Right on who said it (+5 pts)! Title had to be dead on.';
  }

  return {
    titleCorrect,
    speakerCorrect,
    titlePoints,
    speakerPoints,
    totalEarned,
    feedback,
    judgedBy: 'local',
  };
}
