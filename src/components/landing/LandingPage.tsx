'use client';

import Image from 'next/image';
import { useRef } from 'react';
import { fill } from '@/i18n/format';
import { useMessages } from '@/i18n/useMessages';
import { HeroVideo } from './HeroVideo';
import { Icon } from './Icon';
import { LandingCameras } from './LandingCameras';
import { LandingControls } from './LandingControls';
import { LandingFaq } from './LandingFaq';
import { LandingFooter } from './LandingFooter';
import { LandingGarage } from './LandingGarage';
import { LandingNav } from './LandingNav';
import { useHeadingReveal } from './useHeadingReveal';
import {
  FEATURE_ICONS,
  MODE_ICONS,
  LANDING_STAGES,
  landingAsset,
  PLAY_HREF,
  STEP_ICONS,
  twoDigits,
} from './landingContent';

function PlayButton({ large = false }: { large?: boolean }) {
  const m = useMessages();
  return (
    <a className={`pixel-btn play-button ${large ? 'large' : ''}`} href={PLAY_HREF}>
      {m.landing.play}
      <Icon name="icon-play.svg" w={16} h={16} />
    </a>
  );
}

/**
 * The /landing page, ported from the Figma Make design in
 * context/landing-page: hero, how it plays, the stage types, the garage,
 * the cameras, a final call to play and FAQs. The site's front page at
 * `/`; Play goes to the game at `/game`.
 */
export function LandingPage() {
  const m = useMessages();
  const t = m.landing;
  const pageRef = useRef<HTMLDivElement>(null);
  useHeadingReveal(pageRef);

  return (
    <div className="landing-page" ref={pageRef}>
      <main className="page-shell">
        <LandingNav />

        <header id="top" className="hero">
          <div className="hero-backdrop" aria-hidden="true">
            <Image
              src={landingAsset('hero.webp')}
              alt=""
              width={2400}
              height={1566}
              priority
              sizes="1214px"
            />
            <HeroVideo />
          </div>
          <div className="hero-copy">
            <h1>
              <span>{t.hero.top}</span>
              <strong>{t.hero.bottom}</strong>
            </h1>
            <p>{t.hero.body}</p>
            <div className="hero-actions">
              <PlayButton />
              <a className="see-link" href="#gameplay">
                {t.hero.see}
                <Icon name="icon-arrow-down.svg" w={13} h={10} />
              </a>
            </div>
          </div>
        </header>

        {/* A marquee: the items twice over in one track sliding left, so the loop never shows a
            seam; the copy is hidden from assistive tech, and the track holds still under reduced
            motion. */}
        <section className="ticker" aria-label={t.tickerLabel}>
          <div className="ticker-track">
            {[0, 1].map((copy) => (
              <div key={copy} className="ticker-run" aria-hidden={copy === 1 || undefined}>
                {t.ticker.map((item) => (
                  <span key={item}>
                    <b aria-hidden="true">◆</b>
                    {item}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </section>

        <section id="gameplay" className="content-section gameplay">
          <div className="section-heading">
            <h2>
              <span>{t.gameplay.top}</span>
              <strong>{t.gameplay.bottom}</strong>
            </h2>
            <p>{t.gameplay.body}</p>
          </div>
          <div className="steps">
            {t.gameplay.steps.map((step, i) => (
              <article className="step-card" key={step.title}>
                <div className="step-icon">
                  <Icon name={STEP_ICONS[i]!} w={28} h={28} />
                </div>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </article>
            ))}
          </div>
        </section>

        {/* The three ways to play, each with what sets it apart, on a deeper cream band of its own. */}
        <section id="modes" className="modes">
          <div className="content-section">
            <div className="section-heading">
              <h2>
                <span>{t.modes.top}</span>
                <strong>{t.modes.bottom}</strong>
              </h2>
              <p>{t.modes.body}</p>
            </div>
            <div className="mode-grid">
              {t.modes.cards.map((mode, i) => (
                <article className="mode-card" key={mode.title}>
                  <div className="step-icon">
                    <Icon name={MODE_ICONS[i]!} w={28} h={28} />
                  </div>
                  <h3>{mode.title}</h3>
                  <p className="mode-tag">{mode.tag}</p>
                  <p className="mode-text">{mode.text}</p>
                  <ul className="mode-facts">
                    {mode.facts.map((fact) => (
                      <li key={fact}>{fact}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="worlds" className="worlds">
          <div className="content-section">
            <div className="section-heading light">
              <h2>
                <span>{t.worlds.top}</span>
                <strong>{t.worlds.bottom}</strong>
              </h2>
              <p>{t.worlds.body}</p>
            </div>
            <div className="stage-rail">
              {LANDING_STAGES.map((id, i) => {
                const name = m.stageTypes[id];
                return (
                  <article className="stage-card" key={id}>
                    <Image
                      className="stage-image"
                      src={landingAsset(`stage-${id}.png`)}
                      alt={fill(t.worlds.alt, { name })}
                      width={1000}
                      height={1323}
                      sizes="(max-width: 620px) 70vw, 280px"
                    />
                    <div className="stage-meta">
                      <span>{twoDigits(i + 1)}</span>
                      <div>
                        <h3>{name}</h3>
                        <p>{t.worlds.stages[id].note}</p>
                      </div>
                      <b>{t.worlds.stages[id].surface}</b>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <LandingGarage />
        {/* How to drive first, then the four ways to watch it. */}
        <section id="controls" className="camera-section">
          <LandingControls />
          <LandingCameras />
        </section>

        <section className="feature-strip">
          <div className="content-section feature-grid">
            {t.features.map((f, i) => (
              <div className="feature" key={f.title}>
                <Icon name={FEATURE_ICONS[i]!} w={24} h={24} />
                <strong>{f.title}</strong>
                <span>{f.text}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="final-cta">
          <span>{t.cta.kicker}</span>
          <h2>
            {t.cta.line1}
            <br />
            {t.cta.line2}
          </h2>
          <p>{t.cta.body}</p>
          <PlayButton large />
        </section>

        <LandingFaq />

        <LandingFooter />
      </main>
    </div>
  );
}
