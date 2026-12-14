'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ArrowLeft, Bell, Globe, LogIn, LogOut, Menu, Moon, Sun } from 'lucide-react';
import { BrandLogo } from '@/components/shared/BrandLogo';
import { useUIStore } from '@/store/uiStore';
import { useAuth } from '@/hooks/useAuth';
import { t } from '@/lib/i18n';

export function TopBar({
  title,
  onMenuClick,
}: {
  title?: string;
  onMenuClick?: () => void;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { lang, setLang, theme, setTheme } = useUIStore();
  const { user, profile, signOut } = useAuth();

  const isNested = pathname !== '/' && pathname.split('/').filter(Boolean).length > 1;
  const displayTitle = title || t('appName', lang);

  return (
    <header className="sticky top-0 z-30 flex h-14 w-full items-center justify-between gap-1 border-b border-[var(--color-border)] bg-[var(--color-bg-base)]/90 px-2.5 sm:px-4 backdrop-blur-md">
      <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 flex-1">
        {onMenuClick && (
          <button
            type="button"
            onClick={onMenuClick}
            className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-[var(--color-surface-2)] cursor-pointer md:hidden shrink-0"
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5" />
          </button>
        )}
        {isNested ? (
          <button
            type="button"
            onClick={() => router.back()}
            className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-[var(--color-surface-2)] cursor-pointer"
            aria-label={t('back', lang)}
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
        ) : (
          <Link href="/welcome" aria-label="Landing Home">
            <BrandLogo size={28} />
          </Link>
        )}
        <h1 className="truncate font-display text-base font-bold">{displayTitle}</h1>
      </div>

      <div className="flex items-center gap-0.5 sm:gap-1 shrink-0">
        <button
          type="button"
          onClick={() => setTheme(theme === 'light' ? 'dark' : 'light', user?.id)}
          className="flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-2)] cursor-pointer"
          aria-label="Toggle theme"
        >
          {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
        </button>
        <button
          type="button"
          onClick={() => setLang(lang === 'en' ? 'hi' : 'en')}
          className="flex h-10 sm:h-11 items-center justify-center gap-1 rounded-full px-2 text-xs font-semibold text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-2)] cursor-pointer"
          aria-label="Toggle language"
        >
          <Globe className="h-4 w-4" />
          <span className="hidden xs:inline sm:inline">{lang.toUpperCase()}</span>
        </button>
        <Link
          href="/quests"
          className="relative flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full hover:bg-[var(--color-surface-2)]"
          aria-label={t('notifications', lang)}
        >
          <Bell className="h-4 w-4 sm:h-5 sm:w-5 text-[var(--color-text-secondary)]" />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[var(--color-accent)]" />
        </Link>
        {user ? (
          <button
            type="button"
            onClick={async () => {
              await signOut();
              router.push('/login');
            }}
            className="flex h-11 items-center gap-1.5 rounded-full px-2.5 text-xs font-semibold text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-2)] cursor-pointer"
            title={t('signOut', lang)}
          >
            <span className="hidden sm:inline">{profile?.name ?? 'User'}</span>
            <LogOut className="h-4 w-4 text-[var(--color-flame)]" />
          </button>
        ) : (
          <Link
            href="/login"
            className="flex h-11 items-center gap-1.5 rounded-full bg-[var(--color-accent)]/20 px-3 text-xs font-semibold text-[var(--color-glow)] hover:bg-[var(--color-accent)]/30"
          >
            <LogIn className="h-4 w-4" />
            <span>{t('signIn', lang)}</span>
          </Link>
        )}
      </div>
    </header>
  );
}
