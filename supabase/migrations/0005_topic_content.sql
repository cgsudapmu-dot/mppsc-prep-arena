-- Add persistent rich study content, images, YouTube videos, and PDFs to topics
alter table public.topics
  add column if not exists study_notes_en text,
  add column if not exists study_notes_hi text,
  add column if not exists images_json jsonb not null default '[]'::jsonb,
  add column if not exists videos_json jsonb not null default '[]'::jsonb,
  add column if not exists pdfs_json jsonb not null default '[]'::jsonb;
