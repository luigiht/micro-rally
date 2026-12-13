import type { Metadata } from 'next';
import { landingFontClass } from '@/components/landing/landingFonts';
import { LegalPage } from '@/components/legal/LegalPage';
import { en } from '@/i18n/messages/en';
import '@/components/landing/landing.css';
import '@/components/landing/sitePage.css';

export const metadata: Metadata = {
  title: en.privacy.title,
  description: en.privacy.intro,
  alternates: { canonical: '/privacy' },
};

export default function PrivacyPage() {
  return (
    <div className={landingFontClass}>
      <LegalPage doc="privacy" />
    </div>
  );
}
