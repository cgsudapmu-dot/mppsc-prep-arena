'use client';

import Link from 'next/link';
import { Plus } from 'lucide-react';

export function FAB({ href = '/notes/new', label = 'New Note' }: { href?: string; label?: string }) {
  return (
    <Link
      href={href}
      aria-label={label}
      className="fixed bottom-20 right-4 z-20 flex h-14 w-14 items-center justify-center rounded-full bg-[var(--color-accent)] text-white shadow-[var(--shadow-glow)] hover:bg-[var(--color-accent-hover)] md:bottom-8 md:right-8"
    >
      <Plus className="h-6 w-6" />
    </Link>
  );
}
