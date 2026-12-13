'use client';

import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <Card className="border-dashed bg-gradient-to-b from-[var(--color-surface)] to-[var(--color-surface-2)]/40">
      <CardContent className="flex flex-col items-center justify-center py-8 text-center">
        <Image
          src="/images/empty-owl.svg"
          alt="Panditji Owl"
          width={96}
          height={84}
          className="mb-3"
        />
        <h4 className="font-display text-base font-semibold">{title}</h4>
        <p className="mt-1 max-w-xs text-sm text-[var(--color-text-secondary)]">
          {description}
        </p>
        {actionLabel && onAction && (
          <Button className="mt-4" onClick={onAction}>
            {actionLabel}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
