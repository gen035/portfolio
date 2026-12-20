import path from 'node:path';
import type { NextConfig } from 'next';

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
};

export default nextConfig;
