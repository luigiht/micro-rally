import type { Metadata } from 'next';
import { DesignSystemPage } from '@/components/design-system/DesignSystemPage';
import { landingFontClass } from '@/components/landing/landingFonts';
import '@/components/landing/landing.css';
import '@/components/landing/sitePage.css';
import '@/components/design-system/designSystem.css';

/* Unlisted: reachable by its URL only. Nothing links here, it is not in the sitemap, and search engines are told to skip it. */
export const metadata: Metadata = {
  title: 'Design system',
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: { index: false, follow: false },
  },
};

export default function DesignSystemRoute() {
  return (
    <div className={landingFontClass}>
      <DesignSystemPage />
    </div>
  );
}
