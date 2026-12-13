'use client';

import { LandingFooter } from '@/components/landing/LandingFooter';
import { LandingNav } from '@/components/landing/LandingNav';
import { ControlSections } from './ControlSections';
import { FoundationSections } from './FoundationSections';
import { GuidanceSections } from './GuidanceSections';
import { HudSections } from './HudSections';
import { IconSections } from './IconSections';
import { LandingSections } from './LandingSections';
import { PanelSections } from './PanelSections';

const SECTIONS = [
  ['principles', 'Principles'],
  ['voice', 'Voice and copy'],
  ['colour', 'Colour'],
  ['type', 'Type'],
  ['logo', 'Logo'],
  ['icons', 'Pixel glyphs'],
  ['pace-notes', 'Pace-note cards'],
  ['landing-icons', 'Landing icons'],
  ['buttons', 'Buttons'],
  ['forms', 'Form fields'],
  ['surfaces', 'Surfaces and tags'],
  ['dialogs', 'Dialogs and menus'],
  ['garage', 'Garage'],
  ['hud', 'Driving HUD'],
  ['landing', 'Landing page'],
  ['site-pages', 'Site pages'],
  ['motion', 'Motion'],
  ['access', 'Accessibility'],
] as const;

/**
 * The unlisted design system page: every part of the game and the landing
 * page with the rules for using it. Its samples are the real components and
 * classes wherever they don't need a running stage. The nav, heading band and
 * footer are the site pages' own; the body uses the game's styles, and each
 * landing specimen sits in its own `.landing-page` wrapper (whose button
 * reset would otherwise restyle the game's pixel buttons).
 */
export function DesignSystemPage() {
  return (
    <div className="ds-page">
      <div className="landing-page">
        <LandingNav base="/" />
        <header id="top" className="site-hero">
          <div className="content-section section-heading">
            <h1>
              <span>Design</span>
              <strong>System</strong>
            </h1>
          </div>
        </header>
      </div>

      <div className="ds-layout">
        <nav className="ds-toc" aria-label="Sections">
          <ol>
            {SECTIONS.map(([id, label]) => (
              <li key={id}>
                <a href={`#${id}`}>{label}</a>
              </li>
            ))}
          </ol>
        </nav>
        <main className="ds-main">
          <p className="ds-lede">
            Game styles live in <code className="ds-code">src/app/globals.css</code> (Tailwind theme
            tokens and the <code className="ds-code">pixel-*</code> classes); the landing’s in{' '}
            <code className="ds-code">landing.css</code> and{' '}
            <code className="ds-code">sitePage.css</code>, scoped under{' '}
            <code className="ds-code">.landing-page</code>. Where this page and older notes differ,
            this page applies.
          </p>
          <FoundationSections />
          <IconSections />
          <ControlSections />
          <PanelSections />
          <HudSections />
          <LandingSections />
          <GuidanceSections />
        </main>
      </div>

      <div className="landing-page">
        <LandingFooter base="/" />
      </div>
    </div>
  );
}
