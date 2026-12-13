import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'MPPSC Prep Arena',
    short_name: 'PrepArena',
    description: 'Gamified AI Study Companion for MPPSC State Service Prelims 2027',
    start_url: '/',
    display: 'standalone',
    orientation: 'portrait',
    theme_color: '#6D28D9',
    background_color: '#0B1020',
    icons: [
      {
        src: '/icons/icon-192.svg',
        sizes: '192x192',
        type: 'image/svg+xml',
      },
      {
        src: '/icons/icon-512.svg',
        sizes: '512x512',
        type: 'image/svg+xml',
      },
    ],
  };
}
