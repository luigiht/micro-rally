'use client';

import { useState, type CSSProperties } from 'react';
import { PixelIcon } from '@/components/hud/PixelIcon';
import { PAD_BUTTON } from '@/components/hud/touchPad';
import { QUIET_LINK } from '@/components/splash/ModeSelect';
import { StageTypePicker } from '@/components/splash/StageTypePicker';
import type { StageTypeId } from '@/game/stage/regions';
import { C, Grid, Rules, Section, Specimen } from './dsParts';

function TabsDemo() {
  const tabs = ['New session', 'Join'];
  const [picked, setPicked] = useState(0);
  return (
    <div className="w-full max-w-sm">
      <div role="tablist" aria-label="Session" className="pixel-tabs">
        {tabs.map((t, i) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={picked === i}
            className="pixel-tab"
            onClick={() => setPicked(i)}
          >
            {t}
          </button>
        ))}
      </div>
      <p className="bg-paper p-4 text-sm">
        {picked === 0 ? 'Pick stages, then share the ID.' : 'Paste the ID your friend sent.'}
      </p>
    </div>
  );
}

function SliderDemo() {
  const [level, setLevel] = useState(70);
  return (
    <label className="block w-full max-w-xs text-sm">
      Ambience <span className="font-mono">{level}</span>
      <input
        type="range"
        min={0}
        max={100}
        step={5}
        value={level}
        onChange={(e) => setLevel(Number(e.target.value))}
        className="pixel-range mt-1 w-full"
        style={{ '--fill': `${level}%` } as CSSProperties}
      />
    </label>
  );
}

function ToggleDemo() {
  const [on, setOn] = useState(true);
  const [tick, setTick] = useState(true);
  return (
    <div className="flex flex-col gap-4 text-sm">
      <label className="flex items-center gap-3">
        <input
          type="checkbox"
          className="pixel-checkbox"
          checked={tick}
          onChange={(e) => setTick(e.target.checked)}
        />
        Pace notes spoken aloud
      </label>
      <label className="flex items-center gap-3">
        <input
          type="checkbox"
          className="pixel-switch"
          checked={on}
          onChange={(e) => setOn(e.target.checked)}
        />
        Music while driving
      </label>
      <label className="flex items-center gap-3 text-ink/40">
        <input type="checkbox" className="pixel-checkbox" disabled />
        Disabled
      </label>
    </div>
  );
}

function PickerDemo() {
  const [picked, setPicked] = useState<Set<StageTypeId>>(
    () => new Set(['pinewood', 'coastal'] as StageTypeId[]),
  );
  return <StageTypePicker picked={picked} onChange={setPicked} />;
}

export function ControlSections() {
  return (
    <>
      <Section
        id="buttons"
        title="Buttons"
        lede="Square keys with a 4 px ink ring and a hard shadow. Pressed, a key drops 4 px into its shadow. Every one is at least 44 px tall."
      >
        <Grid>
          <Specimen name="Primary" code="pixel-btn">
            <button type="button" className="pixel-btn">
              Drive
            </button>
          </Specimen>
          <Specimen name="Secondary" code="pixel-btn-ghost">
            <button type="button" className="pixel-btn-ghost">
              Watch replay
            </button>
          </Specimen>
          <Specimen
            name="With a glyph"
            code="pixel-btn inline-flex gap-3 + <PixelIcon className='size-6' />"
          >
            <button type="button" className="pixel-btn inline-flex items-center gap-3">
              <PixelIcon name="player" className="size-6" />
              Free play
            </button>
            <button type="button" className="pixel-btn-ghost inline-flex items-center gap-3">
              <PixelIcon name="trophy" className="size-6" />
              Career
            </button>
          </Specimen>
          <Specimen name="Small · in cards" code="pixel-btn px-3 py-2 text-[10px]">
            <button type="button" className="pixel-btn-ghost px-3 py-2 text-[10px]">
              Use
            </button>
            <button type="button" className="pixel-btn px-3 py-2 text-[10px]">
              Buy $4,000
            </button>
          </Specimen>
          <Specimen name="Toolbar" code="pixel-btn-ghost p-3 md:px-4 · label sr-only below md">
            <button
              type="button"
              className="pixel-btn-ghost inline-flex items-center gap-2 p-3 md:px-4 md:py-3"
            >
              <PixelIcon name="settings" />
              <span>Settings</span>
            </button>
            <button
              type="button"
              className="pixel-btn-ghost inline-flex items-center gap-2 p-3 md:px-4 md:py-3"
            >
              <PixelIcon name="garage" />
              <span>Garage</span>
            </button>
          </Specimen>
          <Specimen name="Touch pad" code="PAD_BUTTON (touchPad.ts) · 56 px">
            <button type="button" aria-label="Steer left" className={`${PAD_BUTTON} grid`}>
              <PixelIcon name="left" className="size-6" />
            </button>
            <button type="button" aria-label="Handbrake" className={`${PAD_BUTTON} grid`}>
              <PixelIcon name="handbrake" className="size-6" />
            </button>
            <button type="button" aria-label="Pause" className={`${PAD_BUTTON} grid`}>
              <PixelIcon name="pause" className="size-6" />
            </button>
          </Specimen>
          <Specimen name="Disabled" code="disabled">
            <button type="button" className="pixel-btn" disabled>
              Drive
            </button>
            <button type="button" className="pixel-btn-ghost" disabled>
              Buy
            </button>
          </Specimen>
          <Specimen name="Quiet link" code="QUIET_LINK (ModeSelect.tsx)">
            <button type="button" className={QUIET_LINK}>
              Change mode
            </button>
          </Specimen>
        </Grid>
        <Rules
          use={[
            <>
              One <C>pixel-btn</C> per panel, for the step forward. Everything else is{' '}
              <C>pixel-btn-ghost</C>.
            </>,
            <>
              Close and Resume are full width at the end of a dialog, where the thumb and the Tab
              key land last.
            </>,
            <>
              On touch, icon-only pads with an <C>aria-label</C>; on desktop the label shows from{' '}
              <C>md</C>.
            </>,
          ]}
          avoid={[
            <>Two orange buttons side by side, or a ghost button for the main action.</>,
            <>Removing the press: the 4 px drop is how a key says it was hit.</>,
          ]}
        />
      </Section>

      <Section
        id="forms"
        title="Form fields"
        lede="Native controls dressed as pixel boxes: they keep the browser’s keyboard, screen-reader and autofill behaviour."
      >
        <Grid>
          <Specimen name="Text field" code="pixel-input · label font-pixel text-xs">
            <label className="flex w-full max-w-xs flex-col gap-2">
              <span className="font-pixel text-xs">Driver name</span>
              <input className="pixel-input w-full" placeholder="Your name on the leaderboard" />
            </label>
          </Specimen>
          <Specimen name="Field with a key" code="pixel-input + pixel-input-btn">
            <label className="flex w-full max-w-xs flex-col gap-2">
              <span className="font-pixel text-xs">Game ID</span>
              <span className="flex gap-3">
                <input
                  className="pixel-input min-w-0 flex-1"
                  placeholder="Paste a Game ID to continue"
                />
                <button
                  type="button"
                  className="pixel-input-btn font-pixel"
                  aria-label="What is a Game ID?"
                >
                  ?
                </button>
              </span>
            </label>
          </Specimen>
          <Specimen name="Dropdown" code="pixel-select">
            <label className="flex w-full max-w-xs flex-col gap-2">
              <span className="font-pixel text-xs">Camera</span>
              <select className="pixel-select w-full" defaultValue="chase">
                <option value="chase">Chase</option>
                <option value="interior">Interior</option>
                <option value="iso">Isometric</option>
              </select>
            </label>
          </Specimen>
          <Specimen name="Footer dropdown" code="pixel-select-sm (on ink)" backdrop="ink">
            <select className="pixel-select-sm" defaultValue="en" aria-label="Language">
              <option value="en">English</option>
              <option value="es">Español</option>
              <option value="it">Italiano</option>
            </select>
          </Specimen>
          <Specimen name="Checkbox and switch" code="pixel-checkbox · pixel-switch">
            <ToggleDemo />
          </Specimen>
          <Specimen name="Slider" code="pixel-range + style --fill">
            <SliderDemo />
          </Specimen>
          <Specimen name="Tabs" code="pixel-tabs > pixel-tab[role=tab][aria-selected]" wide>
            <TabsDemo />
          </Specimen>
          <Specimen name="Stage-type picker" code="<StageTypePicker picked onChange />" wide>
            <PickerDemo />
          </Specimen>
        </Grid>
        <Rules
          use={[
            <>
              A visible pixel label above every field; hints below in DM Sans at <C>text-ink/70</C>.
            </>,
            <>
              Inputs at 16 px so iOS doesn’t zoom; errors inline, in a <C>role=&quot;alert&quot;</C>{' '}
              line.
            </>,
            <>A switch for on/off settings that act at once; a checkbox for choosing from a set.</>,
          ]}
          avoid={[<>Custom-built dropdowns or sliders: style the native element instead.</>]}
        />
      </Section>
    </>
  );
}
