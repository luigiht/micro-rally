import { PACE_COLORS } from '@/components/hud/PaceNoteIcon';
import { C, Grid, Rules, Section, Specimen } from './dsParts';
import { GRADE_ORDER } from './IconSections';

type Swatch = { name: string; hex: string; token: string; use: string };

const GAME_COLOURS: Swatch[] = [
  {
    name: 'Paper',
    hex: '#F9F4EB',
    token: '--color-paper · bg-paper',
    use: 'Every panel, tag, field and ghost button in the game.',
  },
  {
    name: 'Ink',
    hex: '#2B2A33',
    token: '--color-ink · text-ink',
    use: 'Text, glyphs, 4 px rings and the hard drop shadow (at 35%).',
  },
  {
    name: 'Rally orange',
    hex: '#E8623A',
    token: '--color-rally · bg-rally',
    use: 'The one action colour: primary buttons, progress fill, focus outlines, "new record".',
  },
  {
    name: 'Moss',
    hex: '#5D8A4A',
    token: '--color-moss',
    use: 'Rare positive marks: only the “Use” heads on this page today. Never a button.',
  },
];

const LANDING_COLOURS: Swatch[] = [
  { name: 'Paper', hex: '#F3EDDC', token: '--paper', use: 'The site background.' },
  {
    name: 'Paper deep',
    hex: '#E4DCC5',
    token: '--paper-deep',
    use: 'Bands: the modes section and the text pages’ heading.',
  },
  { name: 'Ink', hex: '#252525', token: '--ink', use: 'Headings, body text and the footer.' },
  { name: 'Muted', hex: '#6E6A61', token: '--muted', use: 'Body copy under headings, answers.' },
  {
    name: 'Orange',
    hex: '#F05A2B',
    token: '--orange',
    use: 'Second heading line, numbers, Play.',
  },
  { name: 'Green', hex: '#244F38', token: '--green', use: 'The stage-types band.' },
  { name: 'Line', hex: 'rgba(37,37,37,.16)', token: '--line', use: 'Hairlines between rows.' },
];

function Swatches({ list }: { list: Swatch[] }) {
  return (
    <div className="ds-swatches">
      {list.map((s) => (
        <div className="ds-swatch" key={s.token}>
          <span className="ds-chip" style={{ background: s.hex }} />
          <div>
            <p className="ds-swatch-name">{s.name}</p>
            <p className="ds-hex">
              {s.hex} · <C>{s.token}</C>
            </p>
            <p className="ds-use">{s.use}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

export function FoundationSections() {
  return (
    <>
      <Section
        id="principles"
        title="Principles"
        lede="A tabletop diorama rally: a chunky little car on faceted hills, and an interface that looks like it was printed on the same toy box."
      >
        <Rules
          use={[
            <>
              Square corners, 4 px ink rings and a hard 8 px drop shadow. Everything is a pixel box.
            </>,
            <>Orange means “act here” or “this is yours”. One primary button per panel.</>,
            <>
              The world is the colour; the interface stays paper and ink so it never fights the
              stage.
            </>,
            <>Phone held sideways first: every layout must fit 390 px of height.</>,
            <>Keyboard, touch and controller are equal. Nothing needs a mouse.</>,
          ]}
          avoid={[
            <>Rounded corners, soft blurred shadows, gradients and glass.</>,
            <>Colour as the only signal: a pace note always carries its number.</>,
            <>Text over the road in the middle of the screen while driving.</>,
          ]}
        />
      </Section>

      <Section id="voice" title="Voice and copy">
        <Rules
          use={[
            <>Short, plain and a little dry: “Leave it empty to start a new game.”</>,
            <>Name things the way a rally fan would: stage, checkpoint, pace notes, retire.</>,
            <>
              Every player-facing string lives in <C>src/i18n/messages/{'{en,es,it}'}.ts</C>. A
              missing translation fails the build.
            </>,
            <>Buttons are verbs: Drive, Buy, Resume, Back to checkpoint.</>,
          ]}
          avoid={[
            <>Exclamation marks, hype, urgency or anything that pressures a purchase.</>,
            <>String literals in components (this unlisted page is the one exception).</>,
          ]}
        />
      </Section>

      <Section
        id="colour"
        title="Colour"
        lede="Two palettes from one family: the game’s, defined as Tailwind theme tokens in globals.css, and the landing’s, scoped under .landing-page in landing.css."
      >
        <h3 className="ds-sub">Game</h3>
        <Swatches list={GAME_COLOURS} />
        <h3 className="ds-sub">Landing and site pages</h3>
        <Swatches list={LANDING_COLOURS} />
        <h3 className="ds-sub">Pace-note grades</h3>
        <p className="ds-lede">
          The only saturated colours in the interface: red for the sharpest calls through to green
          for a 6. They always appear with the grade’s number or name.
        </p>
        <div className="ds-pace-scale">
          {GRADE_ORDER.map(String)
            .map((grade) => [grade, PACE_COLORS[grade]!] as const)
            .map(([grade, hex]) => (
              <div key={grade}>
                <span style={{ background: hex }} />
                <p className="ds-name">{grade}</p>
                <p className="ds-hex">{hex}</p>
              </div>
            ))}
        </div>
        <Rules
          use={[
            <>
              The token, never the hex: <C>bg-rally</C>, <C>text-ink/70</C>, <C>var(--orange)</C>.
            </>,
            <>Ink at 70% for secondary text, 35% for shadows, 15–20% for empty bars.</>,
          ]}
          avoid={[
            <>Mixing the two palettes on one surface: game UI on the site keeps game colours.</>,
          ]}
        />
      </Section>

      <Section id="type" title="Type" lede="Three faces, each with one job.">
        <Grid>
          <Specimen name="Pixel · Press Start 2P" code="font-pixel">
            <p className="font-pixel text-lg">0:42.17</p>
            <p className="font-pixel text-xs">Checkpoint 2/5</p>
            <p className="font-pixel text-[10px]">Gear 3</p>
          </Specimen>
          <Specimen name="Reading · DM Sans" code="font-sans (the default)">
            <p className="max-w-xs text-sm">
              Leave the field empty to start a new game. Paste a Game ID to carry on.
            </p>
          </Specimen>
          <Specimen
            name="Display · CS Matbold Pixel, Fugaz One"
            code="var(--landing-heading)"
            backdrop="landing"
          >
            <p className="ds-display">
              <span>Tiny cars</span>
              <strong>Huge rush</strong>
            </p>
          </Specimen>
        </Grid>
        <Rules
          use={[
            <>
              Pixel for numbers, labels, buttons and titles. Sizes 8, 10, 12, 18 and 24 px and up,
              so pixels stay whole.
            </>,
            <>
              DM Sans for anything longer than a few words, at 14 px or more; 16 px in inputs so iOS
              doesn’t zoom.
            </>,
            <>
              The display face only for landing and site headings, in two lines, the second orange.
            </>,
          ]}
          avoid={[
            <>Pixel type for paragraphs, or below 8 px.</>,
            <>
              Digits or accents in the display face: it has only A–Z; the rest falls back to Fugaz
              One.
            </>,
          ]}
        />
      </Section>
    </>
  );
}
