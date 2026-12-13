'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, FileText, Swords, Bot, User } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useUIStore } from '@/store/uiStore';
import { t } from '@/lib/i18n';

export function BottomNav() {
  const pathname = usePathname();
  const { lang } = useUIStore();

  const items = [
    { href: '/', label: t('navHome', lang), icon: Home, center: false },
    { href: '/notes', label: t('navNotes', lang), icon: FileText, center: false },
    { href: '/mcqs', label: t('navPractice', lang), icon: Swords, center: true },
    { href: '/tutor', label: t('navTutor', lang), icon: Bot, center: false },
    { href: '/settings', label: t('navProfile', lang), icon: User, center: false },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-30 flex h-16 items-center justify-around border-t border-[var(--color-border)] bg-[var(--color-surface)]/95 px-2 backdrop-blur-md md:hidden">
      {items.map((item) => {
        const Icon = item.icon;
        const active =
          item.href === '/'
            ? pathname === '/'
            : pathname.startsWith(item.href);

        if (item.center) {
          return (
            <Link
              key={item.href}
              href={item.href}
              className="-mt-6 flex h-14 w-14 flex-col items-center justify-center rounded-full bg-[var(--color-accent)] text-white shadow-[var(--shadow-glow)] transition-transform active:scale-95"
              aria-label={item.label}
            >
              <Icon className="h-6 w-6" />
            </Link>
          );
        }

        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              'flex min-h-[44px] min-w-[44px] flex-col items-center justify-center gap-0.5 rounded-lg px-2 text-[11px] font-medium transition-colors',
              active
                ? 'text-[var(--color-accent)]'
                : 'text-[var(--color-text-secondary)]'
            )}
          >
            <Icon className="h-5 w-5" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
