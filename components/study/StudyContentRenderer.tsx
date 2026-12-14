'use client';

import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Calendar, ChevronLeft, ChevronRight, Layers, ScrollText, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface TopicImage {
  url: string;
  caption: string;
}

function extractTimelineEvents(markdown: string): Array<{ year: string; text: string }> {
  const lines = markdown.split('\n').filter((l) => l.trim().startsWith('-') || l.trim().startsWith('*'));
  const events: Array<{ year: string; text: string }> = [];

  for (const line of lines) {
    const match = line.match(/\b(1[0-9]{3}|20[0-2][0-9]|[3-9][0-9]{2}\s*(?:AD|BC|ई\.?))\b/);
    if (match) {
      const clean = line.replace(/^[-*]\s*/, '').replace(/\*\*/g, '').trim();
      events.push({
        year: match[1],
        text: clean.length > 130 ? `${clean.slice(0, 130)}...` : clean,
      });
    }
    if (events.length >= 8) break;
  }
  return events;
}

export function StudyContentRenderer({
  content,
  images = [],
}: {
  content: string;
  images?: TopicImage[];
}) {
  const [viewMode, setViewMode] = useState<'scroll' | 'flashcards'>('scroll');
  const [cardIdx, setCardIdx] = useState(0);

  // Split content into logical sections by ### headings so we can interleave inline images & flashcards
  const rawSections = content
    .split(/(?=^###\s)/m)
    .map((s) => s.trim())
    .filter(Boolean);

  const sections = rawSections.length > 0 ? rawSections : [content];
  const timeline = extractTimelineEvents(content);

  // Build flashcard deck: all sections + optional timeline card at the end
  const totalCards = sections.length + (timeline.length >= 2 ? 1 : 0);
  const safeIdx = Math.min(cardIdx, Math.max(totalCards - 1, 0));
  const isTimelineCard = timeline.length >= 2 && safeIdx === sections.length;

  const renderMarkdownCard = (section: string) => (
    <div className="rounded-[var(--radius-input)] border border-[var(--color-border)]/70 bg-[var(--color-surface-2)]/40 p-3.5 prose prose-sm max-w-none text-[var(--color-text-primary)] leading-relaxed [&_h3]:mt-0 [&_h3]:mb-2 [&_h3]:font-display [&_h3]:text-base [&_h3]:font-extrabold [&_h3]:text-[var(--color-accent)] [&_h3]:border-l-4 [&_h3]:border-[var(--color-accent)] [&_h3]:pl-2.5 [&_ul]:space-y-1.5 [&_li]:text-[13px] [&_strong]:text-[var(--color-text-primary)] [&_table]:w-full [&_table]:text-xs [&_th]:text-left [&_th]:p-1.5 [&_td]:p-1.5 [&_tr]:border-b [&_tr]:border-[var(--color-border)]/40">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{section}</ReactMarkdown>
    </div>
  );

  const renderTimelineBox = () => (
    <div className="rounded-[var(--radius-card)] border border-[var(--color-accent)]/30 bg-gradient-to-br from-[var(--color-accent)]/10 to-[var(--color-surface)] p-4 space-y-3">
      <div className="flex items-center gap-2 font-display text-xs font-extrabold uppercase tracking-wider text-[var(--color-accent)]">
        <Calendar className="h-4 w-4" />
        <span>Visual Quick Timeline</span>
      </div>
      <div className="relative border-l-2 border-[var(--color-accent)]/40 pl-4 space-y-3">
        {timeline.map((ev, i) => (
          <div key={i} className="relative">
            <span className="absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full bg-[var(--color-accent)] ring-4 ring-[var(--color-surface)]" />
            <span className="inline-block rounded-full bg-[var(--color-accent)]/15 px-2 py-0.5 font-display text-[10px] font-bold text-[var(--color-accent)]">
              {ev.year}
            </span>
            <p className="mt-1 text-xs text-[var(--color-text-secondary)] leading-snug">
              {ev.text}
            </p>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      {/* Reading Mode Switcher: Scroll Cards vs Flashcards */}
      <div className="flex items-center justify-between gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-2)]/60 p-1">
        <button
          type="button"
          onClick={() => setViewMode('scroll')}
          className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold transition ${
            viewMode === 'scroll'
              ? 'bg-[var(--color-accent)] text-white shadow-sm'
              : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
          }`}
        >
          <ScrollText className="h-3.5 w-3.5" />
          <span>Scroll Notes ({sections.length})</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setCardIdx(0);
            setViewMode('flashcards');
          }}
          className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold transition ${
            viewMode === 'flashcards'
              ? 'bg-[var(--color-accent)] text-white shadow-sm'
              : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
          }`}
        >
          <Layers className="h-3.5 w-3.5" />
          <span>Flashcards ({totalCards})</span>
        </button>
      </div>

      {viewMode === 'flashcards' ? (
        <div className="space-y-3">
          {/* Card Progress Bar */}
          <div className="flex items-center justify-between text-[11px] font-semibold text-[var(--color-text-secondary)]">
            <span>
              Card {safeIdx + 1} of {totalCards}
            </span>
            <span className="text-[var(--color-accent)]">
              {Math.round(((safeIdx + 1) / Math.max(totalCards, 1)) * 100)}% Read
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--color-surface-2)]">
            <div
              className="h-full rounded-full bg-[var(--color-accent)] transition-all duration-300"
              style={{ width: `${((safeIdx + 1) / Math.max(totalCards, 1)) * 100}%` }}
            />
          </div>

          {/* Active Flashcard */}
          <div className="min-h-[240px] space-y-3">
            {isTimelineCard ? (
              renderTimelineBox()
            ) : (
              <>
                {renderMarkdownCard(sections[safeIdx])}
                {images[safeIdx] && (
                  <figure className="overflow-hidden rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={images[safeIdx].url}
                      alt={images[safeIdx].caption}
                      className="max-h-56 w-full object-cover"
                    />
                    <figcaption className="flex items-center gap-1.5 px-3 py-2 text-[11px] font-medium text-[var(--color-text-secondary)] bg-[var(--color-surface-2)]/60">
                      <Sparkles className="h-3 w-3 text-[var(--color-accent)] shrink-0" />
                      <span className="truncate">{images[safeIdx].caption}</span>
                    </figcaption>
                  </figure>
                )}
              </>
            )}
          </div>

          {/* Card Navigation */}
          <div className="flex items-center justify-between gap-2 pt-1">
            <Button
              type="button"
              size="sm"
              variant="secondary"
              disabled={safeIdx === 0}
              onClick={() => setCardIdx((i) => Math.max(0, i - 1))}
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Prev</span>
            </Button>
            <div className="flex gap-1">
              {Array.from({ length: totalCards }).map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setCardIdx(idx)}
                  aria-label={`Go to card ${idx + 1}`}
                  className={`h-2 rounded-full transition-all ${
                    idx === safeIdx
                      ? 'w-5 bg-[var(--color-accent)]'
                      : 'w-2 bg-[var(--color-border)] hover:bg-[var(--color-text-muted)]'
                  }`}
                />
              ))}
            </div>
            <Button
              type="button"
              size="sm"
              disabled={safeIdx >= totalCards - 1}
              onClick={() => setCardIdx((i) => Math.min(totalCards - 1, i + 1))}
            >
              <span>Next</span>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          {sections.map((section, idx) => {
            const inlineImg = images[idx];

            return (
              <div key={idx} className="space-y-3">
                {renderMarkdownCard(section)}

                {inlineImg && (
                  <figure className="overflow-hidden rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={inlineImg.url}
                      alt={inlineImg.caption}
                      className="max-h-56 w-full object-cover"
                    />
                    <figcaption className="flex items-center gap-1.5 px-3 py-2 text-[11px] font-medium text-[var(--color-text-secondary)] bg-[var(--color-surface-2)]/60">
                      <Sparkles className="h-3 w-3 text-[var(--color-accent)] shrink-0" />
                      <span className="truncate">{inlineImg.caption}</span>
                    </figcaption>
                  </figure>
                )}
              </div>
            );
          })}

          {/* Extra leftover images if more images than sections */}
          {images.length > sections.length && (
            <div className="grid grid-cols-2 gap-2">
              {images.slice(sections.length).map((img, i) => (
                <figure
                  key={i}
                  className="overflow-hidden rounded-[var(--radius-input)] border border-[var(--color-border)] bg-[var(--color-surface-2)]"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img.url} alt={img.caption} className="h-28 w-full object-cover" />
                  <figcaption className="truncate px-2 py-1 text-[10px] text-[var(--color-text-secondary)]">
                    {img.caption}
                  </figcaption>
                </figure>
              ))}
            </div>
          )}

          {/* Visual Timeline Diagram (auto-extracted from dates in topic) */}
          {timeline.length >= 2 && renderTimelineBox()}
        </div>
      )}
    </div>
  );
}
