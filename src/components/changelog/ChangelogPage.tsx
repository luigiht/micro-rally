'use client';

import { SitePage } from '@/components/landing/SitePage';
import { useMessages } from '@/i18n/useMessages';
import { useSettingsStore } from '@/state/settingsStore';

/**
 * The player-facing changelog: the game's major changes (stage types, cars,
 * modes, gameplay) release by release, newest first. A curated digest of
 * CHANGELOG.md, which keeps every change.
 */
export function ChangelogPage() {
  const m = useMessages();
  const t = m.changelog;
  const locale = useSettingsStore((s) => s.locale);
  // British order in English ("12 December 2026"), as the site's other dates.
  const date = new Intl.DateTimeFormat(locale === 'en' ? 'en-GB' : locale, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });

  return (
    <SitePage
      top={t.top}
      bottom={t.bottom}
      kicker={t.updated}
      intro={t.intro}
      back={t.back}
      flushEnd
    >
      {t.releases.map((r) => (
        <section className="release" key={r.date}>
          <div>
            <time dateTime={r.date}>{date.format(new Date(r.date))}</time>
            <h2>{r.title}</h2>
          </div>
          <ul>
            {r.changes.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </section>
      ))}
    </SitePage>
  );
}
