'use client';

import { useState, useEffect } from 'react';
import { Bell, Download, Globe, LogOut, Moon, Sun } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useUIStore, type ColorPalette } from '@/store/uiStore';
import { t } from '@/lib/i18n';
import { toast } from 'sonner';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
}

export default function SettingsPage() {
  const { user, profile, signOut } = useAuth();
  const { lang, setLang, theme, setTheme, palette, setPalette } = useUIStore();
  const [name, setName] = useState(profile?.name ?? '');
  const [examDate, setExamDate] = useState(profile?.exam_date ?? '2027-05-02');
  const [dailyHours, setDailyHours] = useState(profile?.daily_hours ?? 6);
  const [installEvent, setInstallEvent] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    if (profile) {
      setName(profile.name);
      setExamDate(profile.exam_date);
      setDailyHours(profile.daily_hours);
    }
  }, [profile]);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallEvent(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const saveProfile = async () => {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      toast.info('Preferences updated locally');
      return;
    }

    const { error } = await supabase
      .from('profiles')
      .update({
        name,
        exam_date: examDate,
        daily_hours: dailyHours,
        lang,
        theme,
      })
      .eq('id', user.id);

    if (error) toast.error(error.message);
    else toast.success('Settings saved');
  };

  const tokenUsed = profile?.token_used_month ?? 0;
  const tokenCap = profile?.token_budget_month ?? 500000;
  const budgetPct = Math.min(100, Math.round((tokenUsed / Math.max(1, tokenCap)) * 100));

  return (
    <div className="space-y-4">
      <h2 className="font-display text-lg font-bold">{t('settingsTitle', lang)}</h2>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">{t('navProfile', lang)}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-1">
            <label className="text-xs font-medium">{t('name', lang)}</label>
            <Input value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium">{t('examDate', lang)}</label>
            <Input
              type="date"
              value={examDate}
              onChange={(e) => setExamDate(e.target.value)}
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium">
              {t('dailyHours', lang)}: {dailyHours}h
            </label>
            <input
              type="range"
              min={1}
              max={14}
              value={dailyHours}
              onChange={(e) => setDailyHours(Number(e.target.value))}
              className="w-full accent-[var(--color-accent)]"
            />
          </div>
          <Button className="w-full" onClick={saveProfile}>
            {t('save', lang)}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium flex items-center gap-2">
              <Globe className="h-4 w-4" /> {t('language', lang)}
            </span>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => setLang(lang === 'en' ? 'hi' : 'en')}
            >
              {lang === 'en' ? 'English → हिन्दी' : 'हिन्दी → English'}
            </Button>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-sm font-medium flex items-center gap-2">
              {theme === 'dark' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
              {t('theme', lang)}
            </span>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark', user?.id)}
            >
              {theme === 'dark' ? t('darkTheme', lang) : t('lightTheme', lang)}
            </Button>
          </div>

          <div className="space-y-2 pt-1">
            <span className="text-sm font-medium block">Color Theme</span>
            <div className="grid grid-cols-5 gap-2">
              {(
                [
                  { id: 'violet', label: 'Violet', color: '#7C3AED' },
                  { id: 'saffron', label: 'Saffron', color: '#F97316' },
                  { id: 'emerald', label: 'Emerald', color: '#10B981' },
                  { id: 'ocean', label: 'Ocean', color: '#0EA5E9' },
                  { id: 'rose', label: 'Rose', color: '#EC4899' },
                ] as Array<{ id: ColorPalette; label: string; color: string }>
              ).map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setPalette(c.id, user?.id)}
                  className={`flex flex-col items-center gap-1 rounded-[var(--radius-input)] border p-2 text-[11px] font-medium cursor-pointer transition ${
                    palette === c.id
                      ? 'border-[var(--color-accent)] bg-[var(--color-surface-2)]'
                      : 'border-[var(--color-border)]'
                  }`}
                >
                  <span
                    className="h-5 w-5 rounded-full"
                    style={{ backgroundColor: c.color }}
                  />
                  <span>{c.label}</span>
                </button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-4 space-y-2">
          <div className="flex justify-between text-xs">
            <span>{t('tokenBudget', lang)}</span>
            <span className="font-display">
              {tokenUsed.toLocaleString()} / {tokenCap.toLocaleString()}
            </span>
          </div>
          <Progress value={budgetPct} />
        </CardContent>
      </Card>

      <div className="flex flex-col gap-2">
        {installEvent && (
          <Button
            variant="secondary"
            onClick={() => installEvent.prompt()}
          >
            <Download className="h-4 w-4" />
            <span>{t('installPwa', lang)}</span>
          </Button>
        )}

        <Button
          variant="secondary"
          onClick={async () => {
            if ('Notification' in window) {
              const perm = await Notification.requestPermission();
              toast.info(`Notification permission: ${perm}`);
            }
          }}
        >
          <Bell className="h-4 w-4" />
          <span>{t('enablePush', lang)}</span>
        </Button>

        <Button variant="destructive" onClick={signOut}>
          <LogOut className="h-4 w-4" />
          <span>{t('signOut', lang)}</span>
        </Button>
      </div>
    </div>
  );
}
