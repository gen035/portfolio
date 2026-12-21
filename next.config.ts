import path from 'node:path';
import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

const isDev = process.env.NODE_ENV === 'development';

/**
 * Static CSP (nonces would force dynamic rendering). GA hosts are allowed but nothing loads
 * them before analytics consent. EmailJS is called from the browser.
 */
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' https://*.googletagmanager.com${isDev ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: https://images.ctfassets.net https://*.google-analytics.com https://*.googletagmanager.com",
  "font-src 'self'",
  "connect-src 'self' https://api.emailjs.com https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join('; ');

const securityHeaders = [
  { key: 'Content-Security-Policy', value: contentSecurityPolicy },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
  // Previews and local builds are never indexed.
  ...(process.env.VERCEL_ENV === 'production' ? [] : [{ key: 'X-Robots-Tag', value: 'noindex' }]),
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  experimental: {
    // ~10 KB gzipped of CSS split into ~18 chunks blocked first render on slow networks; inline it.
    inlineCss: true,
  },
  sassOptions: {
    loadPaths: [path.join(process.cwd(), 'src/styles')],
  },
  images: {
    loader: 'custom',
    loaderFile: './src/lib/contentful/image-loader.ts',
    // Default minus 2048/3840, plus 2560: retina desktops (wide photos at 2× on 1920 px, the
    // lightbox) fetched 3840 px files. 2560 covers them with ~55% fewer pixels.
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2560],
  },
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }];
  },
  // Legacy French URLs used the English slugs; redirects run before the proxy.
  async redirects() {
    return [
      {
        source: '/fr/privacy-policy',
        destination: '/fr/politique-de-confidentialite',
        permanent: true,
      },
      { source: '/fr/cookie-policy', destination: '/fr/politique-de-temoins', permanent: true },
    ];
  },
};

export default withNextIntl(nextConfig);
