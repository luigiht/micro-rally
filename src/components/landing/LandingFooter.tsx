'use client';

import { fill } from '@/i18n/format';
import { useMessages } from '@/i18n/useMessages';
import { AUTHOR } from '@/lib/site';
import { Icon } from './Icon';
import { PLAY_HREF } from './landingContent';

/**
 * The dark footer: logo, credit with the copyright, the legal pages and the changelog, and
 * links to the landing's sections. `base` works as in `LandingNav`.
 */
export function LandingFooter({ base = '' }: { base?: '' | '/' }) {
  const m = useMessages();
  const t = m.landing;
  return (
    <footer>
      <a href={base || '#top'} className="footer-logo" aria-label={t.nav.home}>
        <Icon name="logo-footer.svg" w={120} h={53} />
      </a>
      <p>
        {t.footer.by}{' '}
        <a href={AUTHOR.url} target="_blank" rel="noreferrer">
          {AUTHOR.name}
        </a>
        .
        <span className="footer-legal">
          {fill(m.footer.copyright, { year: new Date().getFullYear() })}
          <span aria-hidden="true"> · </span>
          <a href="/privacy">{m.footer.privacy}</a>
          <span aria-hidden="true"> · </span>
          <a href="/terms">{m.footer.terms}</a>
          <span aria-hidden="true"> · </span>
          <a href="/changelog">{m.footer.changelog}</a>
        </span>
      </p>
      <div>
        <a href={`${base}#gameplay`}>{t.nav.gameplay}</a>
        <a href={`${base}#worlds`}>{t.footer.worlds}</a>
        <a href={`${base}#controls`}>{t.nav.controls}</a>
        <a href={PLAY_HREF}>{t.play}</a>
      </div>
    </footer>
  );
}
