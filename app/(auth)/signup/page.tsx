'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Globe, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { createClient } from '@/lib/supabase/client';
import { useUIStore } from '@/store/uiStore';
import { t } from '@/lib/i18n';
import { toast } from 'sonner';

export default function SignupPage() {
  const router = useRouter();
  const { lang, setLang } = useUIStore();
  const [loading, setLoading] = useState(false);

  const schema = z.object({
    name: z.string().min(2, t('nameMin', lang)),
    email: z.string().email(t('invalidEmail', lang)),
    password: z.string().min(6, t('passwordMin', lang)),
  });

  type FormValues = z.infer<typeof schema>;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (values: FormValues) => {
    setLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signUp({
        email: values.email,
        password: values.password,
        options: { data: { name: values.name } },
      });
      if (error) throw error;
      toast.success('Account created! Redirecting...');
      router.push('/');
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Signup failed');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    const supabase = createClient();
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/` },
    });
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
        <CardHeader className="text-center">
          <div className="mb-2 text-4xl">🦉</div>
          <CardTitle className="text-xl">{t('signupTitle', lang)}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
            <div className="space-y-1">
              <label className="text-xs font-medium">{t('name', lang)}</label>
              <Input type="text" placeholder="Aarav Sharma" {...register('name')} />
              {errors.name && (
                <p className="text-xs text-[var(--color-danger)]">{errors.name.message}</p>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium">{t('email', lang)}</label>
              <Input type="email" placeholder="aspirant@example.com" {...register('email')} />
              {errors.email && (
                <p className="text-xs text-[var(--color-danger)]">{errors.email.message}</p>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium">{t('password', lang)}</label>
              <Input type="password" placeholder="••••••" {...register('password')} />
              {errors.password && (
                <p className="text-xs text-[var(--color-danger)]">{errors.password.message}</p>
              )}
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{t('signUp', lang)}</span>
            </Button>
          </form>

          <Button type="button" variant="secondary" className="w-full" onClick={handleGoogle}>
            {t('continueWithGoogle', lang)}
          </Button>

          <p className="text-center text-xs text-[var(--color-text-secondary)]">
            {t('hasAccount', lang)}{' '}
            <Link href="/login" className="text-[var(--color-glow)] underline">
              {t('signIn', lang)}
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
