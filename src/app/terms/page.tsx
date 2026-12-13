import type { Metadata } from 'next';
import { landingFontClass } from '@/components/landing/landingFonts';
import { LegalPage } from '@/components/legal/LegalPage';
import { en } from '@/i18n/messages/en';
import '@/components/landing/landing.css';
import '@/components/landing/sitePage.css';

export const metadata: Metadata = {
  title: en.terms.title,
  description: en.terms.intro,
  alternates: { canonical: '/terms' },
};

export default function TermsPage() {
  return (
    <div className={landingFontClass}>
      <LegalPage doc="terms" />
    </div>
  );
}
