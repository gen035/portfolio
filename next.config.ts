import path from 'node:path';
import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  sassOptions: {
    loadPaths: [path.join(process.cwd(), 'src/styles')],
  },
  images: {
    loader: 'custom',
    loaderFile: './src/lib/contentful/image-loader.ts',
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
