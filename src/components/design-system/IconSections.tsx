import Image from 'next/image';
import { PaceNoteIcon } from '@/components/hud/PaceNoteIcon';
import { PIXEL_ICON_NAMES, PixelIcon } from '@/components/hud/PixelIcon';
import type { PaceGrade } from '@/game/stage/PaceNotes';
import { C, Grid, Rules, Section, Specimen, Sub } from './dsParts';

/** Sharpest first: acute, hairpin, square, then 1 (tightest) to 6. */
export const GRADE_ORDER: readonly PaceGrade[] = ['acute', 'hairpin', 'square', 1, 2, 3, 4, 5, 6];

/** The ink icons; the rest are white, drawn for orange tiles and the orange feature strip. */
const DARK_ICONS = new Set(['icon-arrow-down.svg', 'icon-prev.svg', 'icon-next.svg']);

const LANDING_ICONS = [
  'icon-play.svg',
  'icon-arrow-down.svg',
  'icon-prev.svg',
  'icon-next.svg',
  'icon-step-stage.svg',
  'icon-step-flow.svg',
  'icon-step-garage.svg',
  'icon-trophy.svg',
  'icon-friend.svg',
  'icon-procedural.svg',
  'icon-stages.svg',
];

export function IconSections() {
  return (
    <>
      <Section
        id="logo"
        title="Logo"
        lede="The Micro Rally wordmark: two stacked lines of chunky italic pixel letters with a hard shadow."
      >
        <Grid>
          <Specimen name="On paper · nav" code="/landing/logo-nav.svg" backdrop="landing">
            <Image
              src="/landing/logo-nav.svg"
              alt="Micro Rally"
              width={180}
              height={80}
              unoptimized
            />
          </Specimen>
          <Specimen name="On ink · footer" code="/landing/logo-footer.svg" backdrop="ink">
            <Image
              src="/landing/logo-footer.svg"
              alt="Micro Rally"
              width={180}
              height={80}
              unoptimized
            />
          </Specimen>
          <Specimen name="App icon" code="src/app/icon0.svg · apple-icon.png">
            <Image src="/icon0.svg" alt="Micro Rally app icon" width={72} height={72} unoptimized />
          </Specimen>
        </Grid>
        <Rules
          use={[
            <>
              In a nav it links home with an accessible name; on its own it carries alt text “Micro
              Rally”.
            </>,
            <>The paper version on light backgrounds, the footer version on ink.</>,
          ]}
          avoid={[<>Recolouring, outlining or setting the name in another face.</>]}
        />
      </Section>

      <Section
        id="icons"
        title="Pixel glyphs"
        lede="One-bit glyphs drawn for the game as crisp SVG rectangles in currentColor: 8×8 for controls, 16×16 for stage types and modes."
      >
        <div className="ds-icons">
          {PIXEL_ICON_NAMES.map((name) => (
            <div className="ds-icon" key={name}>
              <PixelIcon name={name} className="size-8" />
              <C>{name}</C>
            </div>
          ))}
        </div>
        <Rules
          use={[
            <>
              <C>{'<PixelIcon name="garage" />'}</C>, sized in whole multiples: an 8×8 glyph at 16,
              24 or 32 px, a 16×16 one at 16 or 32 px.
            </>,
            <>
              Decorative: the button or tag around it carries the label (visible or <C>sr-only</C>).
            </>,
            <>Judge a new glyph at 16 px on a phone, not at 64 px.</>,
          ]}
          avoid={[<>Odd sizes that blur the pixels, outline icon sets, emoji.</>]}
        />
      </Section>

      <Section
        id="pace-notes"
        title="Pace-note cards"
        lede="The co-driver’s calls: a 20×20 pixel card per grade and direction, in the grade’s colour with a soft glow."
      >
        <Sub>Left</Sub>
        <div className="ds-pace-row">
          {GRADE_ORDER.map((g) => (
            <PaceNoteIcon key={String(g)} grade={g} side="left" className="size-15" />
          ))}
        </div>
        <Sub>Right</Sub>
        <div className="ds-pace-row">
          {GRADE_ORDER.map((g) => (
            <PaceNoteIcon key={String(g)} grade={g} side="right" className="size-15" />
          ))}
        </div>
        <Rules
          use={[
            <>
              <C>{'<PaceNoteIcon grade={3} side="left" className="size-15" />'}</C>; a linked second
              corner at <C>size-10</C> after an “into” or “and” tag.
            </>,
            <>
              A live region speaks the call (“Left 3 long”); the cards are hidden from screen
              readers.
            </>,
          ]}
        />
      </Section>

      <Section
        id="landing-icons"
        title="Landing icons"
        lede="The landing’s line icons from the Figma Make design, served from public/landing and always decorative."
      >
        <div className="landing-page ds-landing-icons">
          {LANDING_ICONS.map((name) => (
            <div className="ds-icon" key={name}>
              <span
                className={
                  DARK_ICONS.has(name) ? 'ds-icon-tile' : 'ds-icon-tile ds-icon-tile-orange'
                }
              >
                <Image src={`/landing/${name}`} alt="" width={28} height={28} unoptimized />
              </span>
              <C>{name.replace('.svg', '')}</C>
            </div>
          ))}
        </div>
        <Rules
          use={[
            <>
              <C>{'<Icon name="icon-play.svg" w={16} h={16} />'}</C> next to a text label. Most are
              white, for orange tiles, buttons and the feature strip; the arrows are ink.
            </>,
          ]}
          avoid={[
            <>
              Landing icons inside the game, or pixel glyphs in landing copy (arrow keys excepted).
            </>,
          ]}
        />
      </Section>
    </>
  );
}
