'use client';

import { SitePage } from '@/components/landing/SitePage';
import { twoDigits } from '@/components/landing/landingContent';
import { useMessages } from '@/i18n/useMessages';
import type { Messages } from '@/i18n';
import { AUTHOR } from '@/lib/site';

/** Which legal page: each has its document in the messages and links to the other. */
type LegalDoc = 'privacy' | 'terms';

const OTHER: Record<LegalDoc, LegalDoc> = { privacy: 'terms', terms: 'privacy' };

/** The documents share one shape, so both pages render the same way. */
type LegalContent = Messages['privacy'];

/**
 * A legal page (privacy policy, terms and conditions) as a page of the site:
 * numbered, ruled sections in the landing's style, then the contact line and
 * a link to the other legal page.
 */
export function LegalPage({ doc }: { doc: LegalDoc }) {
  const m = useMessages();
  const content: LegalContent = m[doc];
  const other = OTHER[doc];
  const host = new URL(AUTHOR.url).host;

  return (
    <SitePage
      top={content.top}
      bottom={content.bottom}
      kicker={content.updated}
      intro={content.intro}
      back={content.back}
      end={
        <>
          <p>
            {content.contact}{' '}
            <a href={AUTHOR.url} target="_blank" rel="noopener noreferrer">
              {host}
            </a>
            .
          </p>
          <p>
            {m.legal.seeAlso} <a href={`/${other}`}>{m[other].title}</a>.
          </p>
        </>
      }
    >
      {content.sections.map((s, i) => (
        <section className="legal-section" key={s.title}>
          <span aria-hidden="true">{twoDigits(i + 1)}</span>
          <h2>{s.title}</h2>
          <p>{s.body}</p>
        </section>
      ))}
    </SitePage>
  );
}
