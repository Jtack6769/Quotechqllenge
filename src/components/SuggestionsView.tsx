import React, { useState } from 'react';
import {
  ArrowLeft,
  Mail,
  Send,
  Copy,
  Check,
  MessageSquarePlus,
} from 'lucide-react';
import type { QuoteCategory, QuoteSuggestion } from '../types';

interface SuggestionsViewProps {
  playerName: string;
  suggestions: QuoteSuggestion[];
  onSubmitSuggestion: (suggestion: {
    quoteText: string;
    category: QuoteCategory;
    era: string;
    title: string;
    speakerCharacter: string;
    speakerActor: string;
    speakerAkas: string[];
  }) => Promise<QuoteSuggestion | null>;
  onBack: () => void;
}

const TARGET_EMAIL = 'recrepgh01@gmail.com';

export const SuggestionsView: React.FC<SuggestionsViewProps> = ({
  playerName,
  suggestions,
  onSubmitSuggestion,
  onBack,
}) => {
  const [quoteText, setQuoteText] = useState('');
  const [category, setCategory] = useState<QuoteCategory>('Movie');
  const [era, setEra] = useState('');
  const [title, setTitle] = useState('');
  const [speakerCharacter, setSpeakerCharacter] = useState('');
  const [speakerActor, setSpeakerActor] = useState('');
  const [akasRaw, setAkasRaw] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedNote, setSubmittedNote] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const buildMailtoHref = () => {
    const subject = encodeURIComponent(
      `Quote Challenge Suggestion: ${title || 'New Quote'}`
    );
    const body = encodeURIComponent(
      [
        `Quote: "${quoteText}"`,
        `Category: ${category}`,
        `Era / Year: ${era || 'Not specified'}`,
        `Exact Show / Movie Title: ${title}`,
        `Character Name: ${speakerCharacter}`,
        `Real-Life Actor: ${speakerActor}`,
        `Known AKAs: ${akasRaw || 'None'}`,
        `Submitted By: ${playerName || 'Challenger'}`,
      ].join('\n')
    );
    return `mailto:${TARGET_EMAIL}?subject=${subject}&body=${body}`;
  };

  const handleCopyEmailBody = async () => {
    const text = [
      `To: ${TARGET_EMAIL}`,
      `Quote: "${quoteText}"`,
      `Category: ${category}`,
      `Era: ${era || 'Classic'}`,
      `Title: ${title}`,
      `Character: ${speakerCharacter}`,
      `Actor: ${speakerActor}`,
      `AKAs: ${akasRaw || 'None'}`,
      `From: ${playerName || 'Challenger'}`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!quoteText.trim() || !title.trim() || (!speakerCharacter.trim() && !speakerActor.trim())) {
      setError('Please enter the quote line, exact title, and who said it.');
      return;
    }

    setSubmitting(true);
    const speakerAkas = akasRaw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const saved = await onSubmitSuggestion({
      quoteText: quoteText.trim(),
      category,
      era: era.trim() || 'Classic',
      title: title.trim(),
      speakerCharacter: speakerCharacter.trim() || speakerActor.trim(),
      speakerActor: speakerActor.trim() || speakerCharacter.trim(),
      speakerAkas,
    });
    setSubmitting(false);

    if (saved) {
      setSubmittedNote(
        `Added "${saved.title}" to your playable quote pool! Use the button below if you'd also like to open your email app to send it straight to ${TARGET_EMAIL}.`
      );
    }
  };

  return (
    <section className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:py-10 pb-24 sm:pb-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-amber-300">
            Lobby Suggestions Podium · {TARGET_EMAIL}
          </p>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Suggest a Quote
          </h1>
        </div>

        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-white/15 bg-[#1A1228] px-4 text-sm font-medium text-amber-100 hover:bg-white/10 whitespace-nowrap cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Lobby
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-3xl border border-amber-400/25 bg-[#1A1228] p-6 sm:p-7 lg:col-span-7"
        >
          <div>
            <label
              htmlFor="sug-quote"
              className="block text-sm font-semibold text-amber-100"
            >
              Quote Line
            </label>
            <textarea
              id="sug-quote"
              rows={2}
              value={quoteText}
              onChange={(e) => setQuoteText(e.target.value)}
              placeholder='e.g., "You talking to me?"'
              className="mt-2 w-full rounded-xl border border-amber-400/25 bg-[#0D0914] p-3.5 text-base text-white placeholder:text-amber-100/35 focus:border-amber-400 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="sug-category"
                className="block text-sm font-semibold text-amber-100"
              >
                Category
              </label>
              <select
                id="sug-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as QuoteCategory)}
                className="mt-2 w-full min-h-[48px] rounded-xl border border-amber-400/25 bg-[#0D0914] px-3.5 text-base text-white focus:border-amber-400 focus:outline-none"
              >
                <option value="Movie">Movie</option>
                <option value="TV">Television</option>
                <option value="Sitcom">Sitcom</option>
                <option value="Cartoon">Cartoon</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="sug-era"
                className="block text-sm font-semibold text-amber-100"
              >
                Year / Era (Optional)
              </label>
              <input
                id="sug-era"
                type="text"
                value={era}
                onChange={(e) => setEra(e.target.value)}
                placeholder="e.g., 1976 Drama"
                className="mt-2 w-full min-h-[48px] rounded-xl border border-amber-400/25 bg-[#0D0914] px-4 text-base text-white placeholder:text-amber-100/35 focus:border-amber-400 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="sug-title"
              className="block text-sm font-semibold text-amber-100"
            >
              Exact Show / Movie Title
            </label>
            <input
              id="sug-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Taxi Driver"
              className="mt-2 w-full min-h-[48px] rounded-xl border border-amber-400/25 bg-[#0D0914] px-4 text-base text-white placeholder:text-amber-100/35 focus:border-amber-400 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="sug-char"
                className="block text-sm font-semibold text-amber-100"
              >
                Character Name
              </label>
              <input
                id="sug-char"
                type="text"
                value={speakerCharacter}
                onChange={(e) => setSpeakerCharacter(e.target.value)}
                placeholder="e.g., Travis Bickle"
                className="mt-2 w-full min-h-[48px] rounded-xl border border-amber-400/25 bg-[#0D0914] px-4 text-base text-white placeholder:text-amber-100/35 focus:border-amber-400 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="sug-actor"
                className="block text-sm font-semibold text-amber-100"
              >
                Real-Life Actor / Voice
              </label>
              <input
                id="sug-actor"
                type="text"
                value={speakerActor}
                onChange={(e) => setSpeakerActor(e.target.value)}
                placeholder="e.g., Robert De Niro"
                className="mt-2 w-full min-h-[48px] rounded-xl border border-amber-400/25 bg-[#0D0914] px-4 text-base text-white placeholder:text-amber-100/35 focus:border-amber-400 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="sug-akas"
              className="block text-sm font-semibold text-amber-100"
            >
              Well-Known AKAs (comma-separated)
            </label>
            <input
              id="sug-akas"
              type="text"
              value={akasRaw}
              onChange={(e) => setAkasRaw(e.target.value)}
              placeholder="e.g., De Niro, Bickle, God's Lonely Man"
              className="mt-2 w-full min-h-[48px] rounded-xl border border-amber-400/25 bg-[#0D0914] px-4 text-base text-white placeholder:text-amber-100/35 focus:border-amber-400 focus:outline-none"
            />
          </div>

          {error && (
            <p className="text-sm font-medium text-rose-400">{error}</p>
          )}
          {submittedNote && (
            <p className="rounded-xl border border-emerald-400/30 bg-emerald-400/10 p-3 text-sm text-emerald-200">
              {submittedNote}
            </p>
          )}

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="qc-gold-button inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl px-5 text-sm font-extrabold text-slate-950 whitespace-nowrap cursor-pointer"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              {submitting ? 'Saving...' : 'Save to Game Box'}
            </button>

            <a
              href={buildMailtoHref()}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-amber-400/35 bg-[#0D0914] px-4 text-sm font-semibold text-amber-200 hover:bg-amber-400/10 whitespace-nowrap"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              Email {TARGET_EMAIL}
            </a>

            <button
              type="button"
              onClick={() => void handleCopyEmailBody()}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-white/15 bg-[#0D0914] px-4 text-sm font-medium text-amber-100 hover:bg-white/10 whitespace-nowrap cursor-pointer"
            >
              {copied ? (
                <Check className="h-4 w-4 text-emerald-400" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
        </form>

        {/* Community Box Feed */}
        <div className="rounded-3xl border border-amber-400/20 bg-[#1A1228] p-6 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-display text-xl font-bold text-white">
                Suggested Pool
              </h2>
              <p className="text-xs text-amber-100/70">
                Playable immediately in your Quote Challenge rounds
              </p>
            </div>
            <MessageSquarePlus
              className="h-5 w-5 text-rose-400"
              aria-hidden="true"
            />
          </div>

          {suggestions.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-[#0D0914] p-5 text-sm text-amber-100/70">
              No custom suggestions in the box yet. Drop your first quote on
              the left or send it to <strong>{TARGET_EMAIL}</strong>!
            </div>
          ) : (
            <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
              {suggestions.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl border border-white/10 bg-[#0D0914] p-4"
                >
                  <p className="text-xs text-amber-300">
                    {item.category} · {item.era} · By {item.submittedBy}
                  </p>
                  <p className="mt-1 font-display text-sm font-bold text-white">
                    &ldquo;{item.quoteText}&rdquo;
                  </p>
                  <p className="mt-1 text-xs text-amber-100/70">
                    {item.title} — {item.speakerCharacter} ({item.speakerActor})
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
