import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function WelcomePage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12 text-center bg-[var(--color-bg-base)]">
      <div className="max-w-md space-y-6">
        <div className="text-6xl">🦉</div>
        <div className="space-y-2">
          <h1 className="font-display text-3xl font-extrabold tracking-tight">
            MPPSC Prep Arena
          </h1>
          <p className="text-sm font-medium text-[var(--color-glow)]">
            MPPSC प्रेप एरीना
          </p>
        </div>

        <div className="space-y-2 text-sm text-[var(--color-text-secondary)]">
          <p>Gamified AI Study Companion for MPPSC State Service Prelims 2027</p>
          <p>MPPSC प्रारंभिक परीक्षा 2027 के लिए गेमिफाइड AI अध्ययन साथी</p>
        </div>

        <div className="flex flex-col gap-3 pt-4">
          <Link href="/login">
            <Button className="w-full" size="lg">
              Get Started / शुरू करें
            </Button>
          </Link>
          <Link href="/">
            <Button variant="secondary" className="w-full">
              Preview Dashboard
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
