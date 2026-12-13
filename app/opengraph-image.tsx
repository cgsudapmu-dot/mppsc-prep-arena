import { ImageResponse } from 'next/og';

export const runtime = 'edge';
export const alt = 'MPPSC Prep Arena — Gamified AI Study Companion';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(135deg, #070B1E 0%, #1E1B4B 50%, #3B0764 100%)',
          color: '#F8FAFC',
          fontFamily: 'sans-serif',
          padding: '48px',
          textAlign: 'center',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 112,
            height: 112,
            borderRadius: 32,
            background: 'rgba(139, 92, 246, 0.22)',
            border: '2px solid rgba(251, 191, 36, 0.6)',
            fontSize: 60,
            marginBottom: 24,
          }}
        >
          🦉
        </div>

        <div
          style={{
            fontSize: 20,
            letterSpacing: '0.2em',
            textTransform: 'uppercase',
            color: '#FBBF24',
            marginBottom: 12,
            fontWeight: 700,
          }}
        >
          MPPSC State Service Prelims 2027
        </div>

        <div
          style={{
            fontSize: 64,
            fontWeight: 800,
            letterSpacing: '-0.02em',
            marginBottom: 16,
          }}
        >
          MPPSC Prep Arena
        </div>

        <div
          style={{
            fontSize: 28,
            color: '#CBD5E1',
            maxWidth: 820,
          }}
        >
          Gamified AI Study Companion · Daily Quests · 100-Q Mocks · Bilingual EN & HI
        </div>
      </div>
    ),
    { ...size }
  );
}
