import type { MetadataRoute } from 'next';
import { serverEnv } from '@/config/env.server';
import { siteConfig } from '@/config/site';

/** Only the production deployment is indexable; previews and local builds disallow all. */
export default function robots(): MetadataRoute.Robots {
  if (serverEnv().VERCEL_ENV !== 'production') {
    return { rules: { userAgent: '*', disallow: '/' } };
  }
  return {
    rules: { userAgent: '*', allow: '/' },
    sitemap: `${siteConfig.url}/sitemap.xml`,
    host: siteConfig.url,
  };
}
