import { siteConfig } from '@/config/site';
import messages from '@/content/snapshot/messages.en.json';
import { themeInitScript } from '@/lib/theme/theme';
import Link from 'next/link';
import '@/styles/globals.css';

// Outside any locale there is no request config, so the bundled English dictionary is used.
export default function RootNotFound() {
  const { title, body, backHome } = messages.notFound;
  return (
    <html lang={siteConfig.htmlLang.en} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <title>{title}</title>
      </head>
      <body>
        <main id="main">
          <h1>{title}</h1>
          <p>{body}</p>
          <Link href="/en">{backHome}</Link>
        </main>
      </body>
    </html>
  );
}
