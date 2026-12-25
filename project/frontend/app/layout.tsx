import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { Demo } from '@/components/demo/Demo';
import { ExceptHome } from '@/components/ExceptHome';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { Smooth } from '@/components/Smooth';
import { StartHost } from '@/components/start/StartHost';
import { Themes } from '@/components/Theme';
import { ToTop } from '@/components/ToTop';
import { profile } from '@/content/profile';
import { SITE_INDEXABLE, SITE_URL } from '@/lib/site';
import '@/styles/globals.css';

const description =
  'I build the part after the demo: search that stays fast, AI that knows when to stop, and systems that hold at 3 am. Senior AI and full-stack engineer in Lahore.';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Abdullah Ahmad, senior AI and full-stack engineer',
    template: '%s | Abdullah Ahmad',
  },
  description,
  openGraph: { type: 'website', siteName: 'Abdullah Ahmad', description },
  twitter: { card: 'summary_large_image' },
  robots: SITE_INDEXABLE ? undefined : { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f6f6f8' },
    { media: '(prefers-color-scheme: dark)', color: '#09090d' },
  ],
};

const person = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: profile.name,
  jobTitle: profile.role,
  url: SITE_URL,
  email: `mailto:${profile.contact.email}`,
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Lahore',
    addressCountry: 'PK',
  },
  sameAs: [profile.contact.linkedin],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <Themes>
          <Smooth />
          <Header />
          <main id="main">{children}</main>
          <StartHost />
          <ToTop />
          <Demo />
          <ExceptHome>
            <Footer />
          </ExceptHome>
        </Themes>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }}
        />
      </body>
    </html>
  );
}
