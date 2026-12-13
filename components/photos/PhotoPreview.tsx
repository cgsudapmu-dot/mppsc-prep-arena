'use client';

import { Dialog, DialogTitle } from '@/components/ui/dialog';
import type { Photo } from '@/types';

export function PhotoPreview({
  photo,
  open,
  onOpenChange,
}: {
  photo: Photo | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  if (!photo) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTitle>Study Photo</DialogTitle>
      <div className="mt-3 space-y-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={photo.cloudinary_url}
          alt="Preview"
          className="max-h-72 w-full rounded-[var(--radius-input)] object-contain bg-black/30"
        />
        {photo.ocr_text && (
          <div className="max-h-40 overflow-y-auto rounded-[var(--radius-input)] border border-[var(--color-border)] bg-[var(--color-surface-2)] p-3 text-xs whitespace-pre-wrap">
            {photo.ocr_text}
          </div>
        )}
      </div>
    </Dialog>
  );
}
