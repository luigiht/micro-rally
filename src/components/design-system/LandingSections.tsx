'use client';

import Image from 'next/image';
import { Icon } from '@/components/landing/Icon';
import { LandingControls } from '@/components/landing/LandingControls';
import { FEATURE_ICONS, MODE_ICONS, STEP_ICONS } from '@/components/landing/landingContent';
import { useMessages } from '@/i18n/useMessages';
import { C, Grid, Rules, Section, Specimen, Sub } from './dsParts';

/** The landing's parts, with the page's real copy, each inside a `.landing-page` wrapper. */
export function LandingSections() {
  const m = useMessages();
  const t = m.landing;
  const step = t.gameplay.steps[0]!;
  const mode = t.modes.cards[1]!;
  const feature = t.features[0]!;
  const faq = t.faq.items[0]!;
  const release = m.changelog.releases[0]!;
  const legal = m.terms.sections[0]!;

  return (
    <>
      <Section
        id="landing"
        title="Landing page"
        lede="The site’s front door, ported from the Figma Make design. Every rule is scoped under .landing-page, so none of it reaches the game; the game’s own pixel button is the Play button."
      >
        <Grid>
          <Specimen
            name="Play and see how it plays"
            code="a.pixel-btn.play-button · a.see-link"
            backdrop="landing"
            wide
          >
            <div className="hero-actions" style={{ height: 'auto', paddingTop: 0 }}>
              <a className="pixel-btn play-button" href="/game">
                {t.play}
                <Icon name="icon-play.svg" w={16} h={16} />
              </a>
              <a className="see-link" href="#landing">
                {t.hero.see}
                <Icon name="icon-arrow-down.svg" w={13} h={10} />
              </a>
            </div>
          </Specimen>
          <Specimen
            name="Section heading"
            code=".section-heading > h2 > span + strong, p"
            backdrop="landing"
            wide
          >
            <div className="section-heading w-full">
              <h2>
                <span>{t.gameplay.top}</span>
                <strong>{t.gameplay.bottom}</strong>
              </h2>
              <p>{t.gameplay.body}</p>
            </div>
          </Specimen>
          <Specimen
            name="Ticker"
            code=".ticker > .ticker-track > .ticker-run"
            backdrop="landing"
            wide
            stageClass="ds-overflow"
          >
            <section className="ticker w-full" style={{ marginTop: 0 }} aria-label={t.tickerLabel}>
              {t.ticker.slice(0, 3).map((item) => (
                <span key={item}>
                  <b aria-hidden="true">◆</b>
                  {item}
                </span>
              ))}
            </section>
          </Specimen>
          <Specimen name="Step card" code=".step-card > .step-icon, h3, p" backdrop="landing">
            <article className="step-card w-full" style={{ minHeight: 0 }}>
              <div className="step-icon">
                <Icon name={STEP_ICONS[0]!} w={28} h={28} />
              </div>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </article>
          </Specimen>
          <Specimen
            name="Mode card"
            code=".mode-card > .mode-tag, .mode-text, ul.mode-facts"
            backdrop="landing"
            stageClass="ds-paper-deep"
          >
            <article className="mode-card w-full">
              <div className="step-icon">
                <Icon name={MODE_ICONS[1]!} w={28} h={28} />
              </div>
              <h3>{mode.title}</h3>
              <p className="mode-tag">{mode.tag}</p>
              <p className="mode-text">{mode.text}</p>
              <ul className="mode-facts">
                {mode.facts.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            </article>
          </Specimen>
          <Specimen
            name="Stage card"
            code=".stage-card > .stage-image, .stage-meta"
            backdrop="landing"
            stageClass="ds-green"
          >
            <article className="stage-card" style={{ width: 240 }}>
              <Image
                className="stage-image"
                src="/landing/stage-pinewood.png"
                alt=""
                width={1000}
                height={1323}
                sizes="240px"
              />
              <div className="stage-meta">
                <span>01</span>
                <div>
                  <h3>{m.stageTypes.pinewood}</h3>
                  <p>{t.worlds.stages.pinewood.note}</p>
                </div>
                <b>{t.worlds.stages.pinewood.surface}</b>
              </div>
            </article>
          </Specimen>
          <Specimen
            name="Feature"
            code=".feature-strip .feature"
            backdrop="landing"
            stageClass="ds-orange"
          >
            <div className="feature" style={{ border: 0 }}>
              <Icon name={FEATURE_ICONS[0]!} w={24} h={24} />
              <strong>{feature.title}</strong>
              <span>{feature.text}</span>
            </div>
          </Specimen>
          <Specimen
            name="Question"
            code=".faq-list > details > summary + p"
            backdrop="landing"
            wide
          >
            <div className="faq-list w-full" style={{ marginTop: 0 }}>
              <details open>
                <summary>{faq.question}</summary>
                <p>{faq.answer}</p>
              </details>
            </div>
          </Specimen>
          <Specimen name="Controls" code="<LandingControls />" backdrop="landing" wide>
            <div className="w-full [&_.content-section]:w-full">
              <LandingControls />
            </div>
          </Specimen>
        </Grid>
        <Rules
          use={[
            <>Headings in two lines, the second orange, in the display face.</>,
            <>
              Cards share the game’s hard 8 px shadow; icon tiles are orange with a 2 px ink border.
            </>,
            <>Bands alternate paper, deep paper, green and orange to pace a long scroll.</>,
            <>Every tap target at least 44 px under 950 px wide.</>,
          ]}
          avoid={[
            <>
              Landing classes outside <C>.landing-page</C>, or game panels on the landing.
            </>,
          ]}
        />
      </Section>

      <Section
        id="site-pages"
        title="Site pages"
        lede="Privacy, Terms and Changelog share SitePage: the floating nav, a heading band in deep paper, the body, a way back to the game and the dark footer (the top and bottom of this page)."
      >
        <Sub>Numbered section · legal pages</Sub>
        <div className="landing-page ds-landing-block">
          <section className="legal-section">
            <span>01</span>
            <h2>{legal.title}</h2>
            <p>{legal.body}</p>
          </section>
        </div>
        <Sub>Release · changelog</Sub>
        <div className="landing-page ds-landing-block">
          <section className="release">
            <div>
              <time dateTime={release.date}>
                {new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' }).format(
                  new Date(release.date),
                )}
              </time>
              <h2>{release.title}</h2>
            </div>
            <ul>
              {release.changes.slice(0, 2).map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </section>
        </div>
        <Rules
          use={[
            <>
              Wrap a new text page in <C>{'<SitePage top bottom kicker intro back>'}</C> and load
              landing.css and sitePage.css.
            </>,
          ]}
        />
      </Section>
    </>
  );
}
