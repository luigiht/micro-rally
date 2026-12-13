import type { ReactNode } from 'react';

/*
 * The design system page's own building blocks: a section, a live specimen
 * with its name and code, and Use / Avoid rules. The page is internal,
 * unlisted documentation in English, so its copy lives here rather than in
 * the player dictionaries (decision 324).
 */

/** Where a specimen stands: the game's paper, a stage behind the HUD, dark ink, or the landing's paper. */
export type Backdrop = 'paper' | 'scene' | 'ink' | 'landing';

export function Section({
  id,
  title,
  lede,
  children,
}: {
  id: string;
  title: string;
  lede?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section id={id} className="ds-section" aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className="ds-section-title">
        {title}
      </h2>
      {lede && <p className="ds-lede">{lede}</p>}
      {children}
    </section>
  );
}

/** A sub-heading inside a section. */
export function Sub({ children }: { children: ReactNode }) {
  return <h3 className="ds-sub">{children}</h3>;
}

/** A grid of specimens. */
export function Grid({ children }: { children: ReactNode }) {
  return <div className="ds-grid">{children}</div>;
}

/** A live sample of a component, with its name and an optional code line. */
export function Specimen({
  name,
  code,
  children,
  wide = false,
  backdrop = 'paper',
  tall = false,
  stageClass = '',
}: {
  name: string;
  code?: string;
  children: ReactNode;
  wide?: boolean;
  backdrop?: Backdrop;
  /** A taller stage, for HUD layouts. */
  tall?: boolean;
  /** Extra classes for the stage, such as a band's background. */
  stageClass?: string;
}) {
  const stage = (
    <div className={`ds-stage ds-stage-${backdrop} ${tall ? 'ds-stage-tall' : ''} ${stageClass}`}>
      {children}
    </div>
  );
  return (
    <figure className={`ds-specimen ${wide ? 'ds-wide' : ''}`}>
      {backdrop === 'landing' ? <div className="landing-page">{stage}</div> : stage}
      <figcaption className="ds-caption">
        <span className="ds-name">{name}</span>
        {code && <code className="ds-code">{code}</code>}
      </figcaption>
    </figure>
  );
}

/** Inline code. */
export function C({ children }: { children: ReactNode }) {
  return <code className="ds-code">{children}</code>;
}

export function Rules({ use, avoid }: { use: ReactNode[]; avoid?: ReactNode[] }) {
  return (
    <div className="ds-rules">
      <div>
        <p className="ds-rules-head">Use</p>
        <ul>
          {use.map((r, i) => (
            <li key={i}>{r}</li>
          ))}
        </ul>
      </div>
      {avoid && (
        <div>
          <p className="ds-rules-head ds-avoid">Avoid</p>
          <ul>
            {avoid.map((r, i) => (
              <li key={i}>{r}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
