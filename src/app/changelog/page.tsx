import type { Metadata } from 'next';
import { ChangelogPage } from '@/components/changelog/ChangelogPage';
import { landingFontClass } from '@/components/landing/landingFonts';
import { en } from '@/i18n/messages/en';
import '@/components/landing/landing.css';
import '@/components/landing/sitePage.css';

export const metadata: Metadata = {
  title: en.changelog.title,
  description: en.changelog.intro,
  alternates: { canonical: '/changelog' },
};

export default function ChangelogRoute() {
  return (
    <div className={landingFontClass}>
      <ChangelogPage />
    </div>
  );
}
