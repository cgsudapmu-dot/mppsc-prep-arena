'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Home,
  FileText,
  Swords,
  Zap,
  ClipboardCheck,
  Bot,
  BookOpen,
  BarChart3,
  Trophy,
  Target,
  Award,
  Settings,
  WifiOff,
  X,
} from 'lucide-react';
import { TopBar } from './TopBar';
import { StatusBar } from './StatusBar';
import { BottomNav } from './BottomNav';
import { useAuth } from '@/hooks/useAuth';
import { useOfflineQueue } from '@/hooks/useOfflineQueue';
import { useUIStore } from '@/store/uiStore';
import { t } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { BrandLogo } from '@/components/shared/BrandLogo';
import { BadgeUnlockModal } from '@/components/gamification/BadgeUnlockModal';

export function AppShell({ children }: { children: React.ReactNode }) {
  useAuth();
  const pathname = usePathname();
  const { isOnline } = useOfflineQueue();
  const { lang } = useUIStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Close mobile drawer automatically on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  const desktopNav = [
    { href: '/', label: t('navHome', lang), icon: Home },
    { href: '/notes', label: t('navNotes', lang), icon: FileText },
    { href: '/mcqs', label: t('navPractice', lang), icon: Swords },
    { href: '/quizzes', label: t('navQuizzes', lang), icon: Zap },
    { href: '/mocks', label: t('navMocks', lang), icon: ClipboardCheck },
    { href: '/tutor', label: t('navTutor', lang), icon: Bot },
    { href: '/syllabus', label: t('navSyllabus', lang), icon: BookOpen },
    { href: '/progress', label: t('navProgress', lang), icon: BarChart3 },
    { href: '/leaderboard', label: t('navLeaderboard', lang), icon: Trophy },
    { href: '/quests', label: t('navQuests', lang), icon: Target },
    { href: '/badges', label: t('navBadges', lang), icon: Award },
    { href: '/settings', label: t('navSettings', lang), icon: Settings },
  ];

  return (
    <div className="relative min-h-screen flex overflow-x-hidden">
      {/* Animated background blob gradients */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute -top-24 left-1/4 h-80 w-80 rounded-full bg-[var(--color-accent)]/15 blur-3xl animate-pulse" />
        <div className="absolute -bottom-24 right-1/6 h-80 w-80 rounded-full bg-[var(--color-accent-secondary)]/15 blur-3xl animate-pulse" />
      </div>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-[240px] md:flex-col md:fixed md:inset-y-0 border-r border-[var(--color-border)] bg-[var(--color-surface)] p-4">
        <Link href="/welcome" className="flex items-center gap-2.5 px-2 pb-6">
          <BrandLogo size={32} />
          <div>
            <p className="font-display text-sm font-bold leading-tight">
              {t('appName', lang)}
            </p>
            <p className="text-[11px] text-[var(--color-text-secondary)]">
              Prelims 2027
            </p>
          </div>
        </Link>
        <nav className="flex-1 space-y-1 overflow-y-auto">
          {desktopNav.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === '/'
                ? pathname === '/'
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex min-h-[44px] items-center gap-3 rounded-[var(--radius-button)] px-3 text-sm font-medium transition-colors',
                  active
                    ? 'bg-[var(--color-accent)]/20 text-[var(--color-glow)]'
                    : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-2)] hover:text-[var(--color-text-primary)]'
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Mobile Slide-Over Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 flex h-full w-[265px] max-w-[82vw] flex-col border-r border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-[var(--color-border)]/60">
              <Link
                href="/welcome"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2.5"
              >
                <BrandLogo size={30} />
                <div>
                  <p className="font-display text-sm font-bold leading-tight">
                    {t('appName', lang)}
                  </p>
                  <p className="text-[11px] text-[var(--color-text-secondary)]">
                    Prelims 2027
                  </p>
                </div>
              </Link>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="flex h-10 w-10 items-center justify-center rounded-full text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-2)]"
                aria-label="Close navigation menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="mt-3 flex-1 space-y-1 overflow-y-auto overscroll-contain">
              {desktopNav.map((item) => {
                const Icon = item.icon;
                const active =
                  item.href === '/'
                    ? pathname === '/'
                    : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={cn(
                      'flex min-h-[44px] items-center gap-3 rounded-[var(--radius-button)] px-3 text-sm font-medium transition-colors',
                      active
                        ? 'bg-[var(--color-accent)]/20 text-[var(--color-glow)]'
                        : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-2)] hover:text-[var(--color-text-primary)]'
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 w-full flex flex-col md:pl-[240px]">
        <TopBar onMenuClick={() => setMobileMenuOpen(true)} />
        <StatusBar />

        {!isOnline && (
          <div className="flex items-center justify-center gap-2 bg-[var(--color-warning)]/20 px-4 py-1.5 text-xs font-medium text-[var(--color-warning)]">
            <WifiOff className="h-3.5 w-3.5" />
            <span>{t('offlineBanner', lang)}</span>
          </div>
        )}

        <main className="w-full max-w-md md:max-w-[720px] mx-auto px-3 sm:px-4 py-3 pb-24 overflow-x-hidden">
          {children}
          <footer className="mt-10 border-t border-[var(--color-border)]/60 pt-4 text-center text-xs text-[var(--color-text-muted)]">
            Crafted with <span className="text-[var(--color-flame)]">♥</span> by{' '}
            <span className="font-luxury italic text-sm text-[var(--color-reward-gold)]">
              Raj
            </span>{' '}
            · For{' '}
            <span className="font-luxury italic text-sm text-[var(--color-glow)]">
              Shruti
            </span>
          </footer>
        </main>

        <BottomNav />
        <BadgeUnlockModal />
      </div>
    </div>
  );
}
