'use client';

import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Calendar, Sparkles } from 'lucide-react';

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
        text: clean.length > 110 ? `${clean.slice(0, 110)}...` : clean,
      });
    }
    if (events.length >= 5) break;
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
  // Split content into logical sections by ### headings so we can interleave inline images
  const rawSections = content
    .split(/(?=^###\s)/m)
    .map((s) => s.trim())
    .filter(Boolean);

  const sections = rawSections.length > 0 ? rawSections : [content];
  const timeline = extractTimelineEvents(content);

  return (
    <div className="space-y-5">
      {sections.map((section, idx) => {
        const inlineImg = images[idx];

        return (
          <div key={idx} className="space-y-3">
            <div className="rounded-[var(--radius-input)] border border-[var(--color-border)]/70 bg-[var(--color-surface-2)]/40 p-3.5 prose prose-sm max-w-none text-[var(--color-text-primary)] leading-relaxed [&_h3]:mt-0 [&_h3]:mb-2 [&_h3]:font-display [&_h3]:text-base [&_h3]:font-extrabold [&_h3]:text-[var(--color-accent)] [&_h3]:border-l-4 [&_h3]:border-[var(--color-accent)] [&_h3]:pl-2.5 [&_ul]:space-y-1.5 [&_li]:text-[13px] [&_strong]:text-[var(--color-text-primary)]">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{section}</ReactMarkdown>
            </div>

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
      {timeline.length >= 2 && (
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
      )}
    </div>
  );
}
