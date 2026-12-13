import type { Metadata } from 'next';
import { LandingPage } from '@/components/landing/LandingPage';
import { landingFontClass } from '@/components/landing/landingFonts';
import { en } from '@/i18n/messages/en';
import '@/components/landing/landing.css';

/** The site's front page; Play, and the installed app, go to the game at `/game`. */
export const metadata: Metadata = {
  title: { absolute: en.landing.title },
  description: en.landing.description,
  alternates: { canonical: '/' },
};

export default function Landing() {
  return (
    <div className={landingFontClass}>
      <LandingPage />
    </div>
  );
}
