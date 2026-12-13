'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Globe, Home, Loader2, UserPlus, LogIn, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Tabs } from '@/components/ui/tabs';
import { BrandLogo } from '@/components/shared/BrandLogo';
import { useUIStore } from '@/store/uiStore';
import { t } from '@/lib/i18n';
import { toast } from 'sonner';

interface UserOption {
  id: string;
  name: string;
  level: number;
}

export default function LoginPage() {
  const router = useRouter();
  const { lang, setLang } = useUIStore();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [users, setUsers] = useState<UserOption[]>([]);
  const [selectedName, setSelectedName] = useState('');
  const [newName, setNewName] = useState('');
  const [passcode, setPasscode] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch('/api/auth/passcode')
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.users) && d.users.length > 0) {
          setUsers(d.users);
          setSelectedName(d.users[0].name);
        } else {
          setMode('signup');
        }
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = mode === 'login' ? selectedName : newName;

    if (name.trim().length < 2) {
      toast.error(t('nameMin', lang));
      return;
    }
    if (!/^\d{4}$/.test(passcode)) {
      toast.error('Enter a 4-digit numeric passcode');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/passcode', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode, name, passcode }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed');

      toast.success(mode === 'signup' ? `Welcome, ${name}!` : `Welcome back, ${name}!`);
      router.push('/');
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center px-4 py-10 overflow-hidden">
      {/* Decorative gradient orbs */}
      <div className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-[var(--color-accent)]/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-[var(--color-accent-secondary)]/20 blur-3xl" />

      <div className="fixed left-4 top-4 z-10">
        <Link href="/welcome">
          <Button type="button" variant="secondary" size="sm">
            <Home className="h-4 w-4" />
            <span>Home</span>
          </Button>
        </Link>
      </div>

      <div className="fixed right-4 top-4 z-10">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => setLang(lang === 'en' ? 'hi' : 'en')}
        >
          <Globe className="h-4 w-4" />
          <span>{lang === 'en' ? 'हिन्दी' : 'English'}</span>
        </Button>
      </div>

      <div className="relative z-10 mb-6 text-center space-y-2 max-w-md">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-accent)]/30 bg-[var(--color-accent)]/10 px-3 py-1 text-xs font-semibold text-[var(--color-accent)]">
          <Sparkles className="h-3.5 w-3.5" />
          <span>MPPSC State Service Prelims 2027</span>
        </div>
        <h1 className="font-display text-3xl font-extrabold tracking-tight">
          {t('appName', lang)}
        </h1>
        <p className="text-xs text-[var(--color-text-secondary)]">
          {t('tagline', lang)}
        </p>
      </div>

      <Card className="relative z-10 w-full max-w-md backdrop-blur-md bg-[var(--color-surface)]/90 shadow-[var(--shadow-raised)]">
        <CardHeader className="items-center text-center space-y-2 pb-2">
          <BrandLogo size={44} />
          <CardTitle className="text-lg">{t('loginTitle', lang)}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Tabs
            value={mode}
            onValueChange={(v) => setMode(v as 'login' | 'signup')}
            tabs={[
              { value: 'login', label: t('signIn', lang) },
              { value: 'signup', label: 'Create New Login' },
            ]}
          />

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'login' ? (
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[var(--color-text-secondary)]">
                  Select User
                </label>
                {users.length > 0 ? (
                  <select
                    value={selectedName}
                    onChange={(e) => setSelectedName(e.target.value)}
                    className="min-h-[44px] w-full rounded-[var(--radius-input)] border border-[var(--color-border)] bg-[var(--color-surface-2)] px-3 text-sm"
                  >
                    {users.map((u) => (
                      <option key={u.id} value={u.name}>
                        {u.name} (Lvl {u.level})
                      </option>
                    ))}
                  </select>
                ) : (
                  <Input
                    value={selectedName}
                    onChange={(e) => setSelectedName(e.target.value)}
                    placeholder="Enter your name (e.g. Shruti)"
                  />
                )}
              </div>
            ) : (
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[var(--color-text-secondary)]">
                  {t('name', lang)}
                </label>
                <Input
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Shruti or Raj"
                />
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[var(--color-text-secondary)]">
                4-Digit Passcode
              </label>
              <Input
                type="password"
                inputMode="numeric"
                maxLength={4}
                value={passcode}
                onChange={(e) => setPasscode(e.target.value.replace(/\D/g, '').slice(0, 4))}
                placeholder="••••"
                className="text-center font-display text-xl tracking-[0.6em]"
              />
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : mode === 'login' ? (
                <LogIn className="h-4 w-4" />
              ) : (
                <UserPlus className="h-4 w-4" />
              )}
              <span>{mode === 'login' ? t('signIn', lang) : 'Create & Sign In'}</span>
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
