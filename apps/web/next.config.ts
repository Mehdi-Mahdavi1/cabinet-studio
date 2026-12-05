import type { NextConfig } from 'next';

const api = new URL(process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000');

const config: NextConfig = {
  output: 'standalone',
  poweredByHeader: false,
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      {
        protocol: api.protocol.replace(':', '') as 'http' | 'https',
        hostname: api.hostname,
        port: api.port,
        pathname: '/files/**',
      },
    ],
    // next/image refuses private IPs by default. Allow it only when the API itself is local.
    dangerouslyAllowLocalIP: ['localhost', '127.0.0.1'].includes(api.hostname),
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        ],
      },
    ];
  },
};

export default config;
