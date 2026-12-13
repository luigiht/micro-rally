'use client';

import type { ReactNode } from 'react';
import { Icon } from './Icon';
import { LandingFooter } from './LandingFooter';
import { LandingNav } from './LandingNav';
import { PLAY_HREF } from './landingContent';

type SitePageProps = {
  /** The heading's two lines, the second in orange. */
  top: string;
  bottom: string;
  /** A short orange line above the intro, such as the date it was updated. */
  kicker: string;
  intro: string;
  /** The page's body, on the paper under the heading band. */
  children: ReactNode;
  /** Closing lines above the way back to the game. */
  end?: ReactNode;
  /** Whether the closing lines start flush rather than past a numbered column. */
  flushEnd?: boolean;
  /** The label of the button back to the game. */
  back: string;
};

/**
 * A text page of the site in the landing's style (privacy, terms,
 * changelog): the floating nav, a two-line heading with the intro beside it
 * on a deeper cream band, the body on the paper, a way back to the game and
 * the dark footer. Requires `landing.css` and `sitePage.css`.
 */
export function SitePage({
  top,
  bottom,
  kicker,
  intro,
  children,
  end,
  flushEnd,
  back,
}: SitePageProps) {
  return (
    <div className="landing-page">
      <main className="page-shell">
        <LandingNav base="/" />

        <header id="top" className="site-hero">
          <div className="content-section section-heading">
            <h1>
              <span>{top}</span>
              <strong>{bottom}</strong>
            </h1>
            <div>
              <p className="site-kicker">{kicker}</p>
              <p>{intro}</p>
            </div>
          </div>
        </header>

        <div className="content-section site-body">
          {children}
          <aside className={`site-end ${flushEnd ? 'flush' : ''}`}>
            {end}
            <a className="pixel-btn play-button" href={PLAY_HREF}>
              {back}
              <Icon name="icon-play.svg" w={16} h={16} />
            </a>
          </aside>
        </div>

        <LandingFooter base="/" />
      </main>
    </div>
  );
}
