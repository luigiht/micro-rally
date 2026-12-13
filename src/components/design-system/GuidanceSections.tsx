import { C, Rules, Section } from './dsParts';

export function GuidanceSections() {
  return (
    <>
      <Section
        id="motion"
        title="Motion"
        lede="Short and physical, like a toy: things press, slide and drop, never float."
      >
        <Rules
          use={[
            <>A key press moves 4 px into its shadow, instantly. A switch slides in 120 ms.</>,
            <>
              Landing headings rise into view once; the ticker slides; the hero video fades in over
              its still.
            </>,
            <>
              Under <C>prefers-reduced-motion</C>: no camera shake, longer cinematic shots with a
              fixed lens, no controller rumble, a still ticker and no heading reveals. A global rule
              cuts every CSS transition and animation to 0.01 ms.
            </>,
          ]}
          avoid={[
            <>
              Bounces, parallax or easing longer than a second; motion that carries meaning on its
              own.
            </>,
          ]}
        />
      </Section>

      <Section
        id="access"
        title="Accessibility"
        lede="A written requirement from the first commit, checked on every change."
      >
        <Rules
          use={[
            <>
              Keyboard-only play, including every menu, dialog and the garage. Controller menus:
              D-pad to move, A to select, B to go back.
            </>,
            <>
              Focus: a 3 px dashed orange outline on pixel controls, solid elsewhere. In the game
              rings appear from the first Tab (<C>useFocusRingGate</C>) and stay hidden for mouse
              and touch.
            </>,
            <>Touch targets at least 44 px; pads 56 px.</>,
            <>
              Icon-only buttons keep an <C>aria-label</C> or an <C>sr-only</C> label; pace notes and
              progress are announced.
            </>,
            <>
              Native <C>select</C>, <C>details</C>, checkboxes and ranges, styled rather than
              rebuilt.
            </>,
            <>
              Ink on paper is 12.9:1. Paper on rally orange is 3.1:1, below AA for the 12 px button
              labels: a known gap, so keep orange labels to one or two words and never put body text
              on orange.
            </>,
          ]}
          avoid={[
            <>Colour as the only cue, text under 14 px for reading, focus traps outside dialogs.</>,
          ]}
        />
      </Section>
    </>
  );
}
