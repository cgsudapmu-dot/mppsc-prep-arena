'use client';

import type { Photo } from '@/types';

export function PhotoGrid({
  photos,
  onSelect,
}: {
  photos: Photo[];
  onSelect?: (photo: Photo) => void;
}) {
  if (photos.length === 0) return null;

  return (
    <div className="grid grid-cols-3 gap-2">
      {photos.map((photo) => (
        <button
          key={photo.id}
          type="button"
          onClick={() => onSelect?.(photo)}
          className="aspect-square overflow-hidden rounded-[var(--radius-input)] border border-[var(--color-border)] bg-[var(--color-surface-2)] cursor-pointer"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={photo.cloudinary_url}
            alt="Study note"
            className="h-full w-full object-cover"
          />
        </button>
      ))}
    </div>
  );
}
