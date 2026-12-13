'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Globe, Loader2, UserPlus, LogIn } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Tabs } from '@/components/ui/tabs';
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
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-8 bg-[var(--color-bg-base)]">
      <div className="fixed right-4 top-4">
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

      <Card className="w-full max-w-md">
        <CardHeader className="text-center space-y-2">
          <div className="text-4xl">🦉</div>
          <CardTitle className="text-xl">{t('appName', lang)}</CardTitle>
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
