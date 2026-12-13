'use client';

import { useState } from 'react';
import { NationBadge } from '@/components/career/NationBadge';
import { HudDialog } from '@/components/hud/HudDialog';
import { PixelIcon } from '@/components/hud/PixelIcon';
import { InfoDialog } from '@/components/splash/InfoDialog';
import { C, Grid, Rules, Section, Specimen, Sub } from './dsParts';

function HudDialogDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="pixel-btn-ghost" onClick={() => setOpen(true)}>
        Open a panel
      </button>
      {open && (
        <div className="fixed inset-0 z-[100]">
          <HudDialog
            id="ds-hud"
            title="Settings"
            subtitle="Saved with your game."
            closeLabel="Close"
            onClose={() => setOpen(false)}
          >
            <label className="mt-5 flex flex-col gap-2">
              <span className="font-pixel text-xs">Camera</span>
              <select className="pixel-select w-full" defaultValue="chase">
                <option value="chase">Chase</option>
                <option value="interior">Interior</option>
              </select>
            </label>
          </HudDialog>
        </div>
      )}
    </>
  );
}

function InfoDialogDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        className="pixel-input-btn h-14 font-pixel"
        aria-label="What is a Game ID?"
        onClick={() => setOpen(true)}
      >
        ?
      </button>
      {open && (
        <div className="fixed inset-0 z-[100]">
          <InfoDialog
            id="ds-info"
            title="Game ID"
            closeLabel="Close"
            onClose={() => setOpen(false)}
          >
            Anyone with this ID can load the game, so share it only with people you want playing it.
          </InfoDialog>
        </div>
      )}
    </>
  );
}

function StatBar({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center gap-2 text-[10px]">
      <span className="w-14 text-ink/70">{label}</span>
      <span className="h-2 flex-1 bg-ink/15">
        <span className="block h-full bg-ink" style={{ width: `${value * 100}%` }} />
      </span>
    </div>
  );
}

export function PanelSections() {
  return (
    <>
      <Section
        id="surfaces"
        title="Surfaces and tags"
        lede="Panels are borderless paper with the hard shadow; buttons and fields add the ink ring. Tags are the small labels of the HUD."
      >
        <Grid>
          <Specimen name="Panel" code="pixel-box">
            <div className="pixel-box p-5 text-sm">A panel of paper.</div>
          </Specimen>
          <Specimen name="Dark panel" code="pixel-box-dark" backdrop="scene">
            <div className="pixel-box-dark p-5 text-sm">Over the stage.</div>
          </Specimen>
          <Specimen name="Tags" code="pixel-tag · + bg-ink text-paper · + bg-rally text-paper">
            <span className="pixel-tag px-2 py-1 font-pixel text-[10px]">Lap 2/3</span>
            <span className="pixel-tag bg-ink px-2 py-1 font-pixel text-[10px] text-paper">
              Replay
            </span>
            <span className="pixel-tag bg-rally px-2 py-1 font-pixel text-[10px] text-paper">
              +5s penalties
            </span>
          </Specimen>
          <Specimen name="Card inside a panel" code="border-4 border-ink p-3">
            <div className="w-56 border-4 border-ink p-3">
              <h4 className="font-pixel text-[10px]">Tyres</h4>
              <p className="mt-2 text-xs text-ink/80">More grip in every corner.</p>
            </div>
          </Specimen>
          <Specimen name="Nation badge" code='<NationBadge nation="FI" />'>
            <p className="text-sm">
              <NationBadge nation="FI" />
              Aino Lehtinen
            </p>
            <p className="text-sm">
              <NationBadge nation="KE" />
              Wanjiru Kamau
            </p>
          </Specimen>
          <Specimen name="Scrim" code="pixel-scrim">
            <div className="pixel-scrim grid h-24 w-full place-items-center">
              <span className="pixel-tag px-2 py-1 font-pixel text-[10px]">Behind dialogs</span>
            </div>
          </Specimen>
        </Grid>
        <Rules
          use={[
            <>
              One panel at a time over the stage. Cards inside a panel use the ink border, not
              another shadow.
            </>,
            <>Tags for short status: a count, a mode, a warning.</>,
          ]}
          avoid={[<>Stacking panels, or a shadow on a shadow.</>]}
        />
      </Section>

      <Section
        id="dialogs"
        title="Dialogs and menus"
        lede="Modal panels on a scanline scrim. Focus moves to Close on open and back to the opener on close; Esc closes."
      >
        <Grid>
          <Specimen
            name="HUD dialog"
            code="<HudDialog id title subtitle closeLabel onClose footer>"
          >
            <HudDialogDemo />
          </Specimen>
          <Specimen name="Info dialog" code="<InfoDialog id title closeLabel onClose>">
            <InfoDialogDemo />
          </Specimen>
          <Specimen
            name="Mode menu"
            code="ModeSelect · pixel-btn then pixel-btn-ghost, hint below"
            wide
          >
            <ul className="w-full max-w-sm space-y-5">
              {(
                [
                  ['player', 'Free play', 'Endless stages, your own garage.', 'pixel-btn'],
                  ['trophy', 'Career', 'Ten championships against rivals.', 'pixel-btn-ghost'],
                  [
                    'players',
                    'Multiplayer',
                    'Race a friend, whenever you like.',
                    'pixel-btn-ghost',
                  ],
                ] as const
              ).map(([icon, label, hint, cls]) => (
                <li key={label}>
                  <button
                    type="button"
                    className={`${cls} inline-flex w-full items-center justify-center gap-3`}
                  >
                    <PixelIcon name={icon} className="size-6 shrink-0" />
                    {label}
                  </button>
                  <p className="mt-3 text-sm text-ink/70">{hint}</p>
                </li>
              ))}
            </ul>
          </Specimen>
          <Specimen name="Result panel" code="pixel-box · dl grid-cols-[1fr_auto]">
            <div className="pixel-box w-72 p-6">
              <h4 className="font-pixel text-lg leading-snug">Stage complete</h4>
              <p className="mt-2 font-pixel text-[10px] text-rally">New record</p>
              <dl className="mt-4 grid grid-cols-[1fr_auto] gap-y-2 text-sm">
                <dt>Time</dt>
                <dd className="text-right font-pixel text-xs leading-6">2:14.08</dd>
                <dt>Prize</dt>
                <dd className="text-right font-pixel text-xs leading-6">$1,200</dd>
              </dl>
              <div className="mt-6 flex gap-2">
                <button type="button" className="pixel-btn-ghost flex-1 px-2">
                  Replay
                </button>
                <button type="button" className="pixel-btn flex-1 px-2">
                  Next
                </button>
              </div>
            </div>
          </Specimen>
        </Grid>
        <Rules
          use={[
            <>Actions scroll with the content, so a short landscape screen never covers it.</>,
            <>
              Wider panels on short screens with the <C>short:</C> variant; less padding, never
              smaller type.
            </>,
          ]}
          avoid={[<>Dialogs that open themselves while driving, or close on a tap outside.</>]}
        />
      </Section>

      <Section
        id="garage"
        title="Garage"
        lede="The dealership and upgrades: stat bars from the physics, level pips and the price beside the action."
      >
        <Grid>
          <Specimen name="Dealership card" code="border-4 border-ink p-3 · stat bars h-2">
            <div className="w-64 border-4 border-ink p-3">
              <h4 className="flex flex-wrap items-center gap-2 font-pixel text-[10px] leading-snug">
                Sirocco Dakar Truck
                <span className="pixel-tag px-1.5 py-0.5 text-[8px] text-rally">Special</span>
              </h4>
              <div className="mt-3 space-y-1">
                <StatBar label="Speed" value={0.55} />
                <StatBar label="Grip" value={0.7} />
                <StatBar label="Accel" value={0.45} />
              </div>
              <div className="mt-3 flex items-center justify-between gap-2">
                <span className="font-pixel text-[10px]">$26,000</span>
                <button type="button" className="pixel-btn px-3 py-2 text-[10px]">
                  Buy
                </button>
              </div>
            </div>
          </Specimen>
          <Specimen name="Upgrade" code="level pips size-2.5 bg-rally / bg-ink/20">
            <div className="flex w-56 flex-col border-4 border-ink p-3">
              <h4 className="font-pixel text-[10px] leading-snug">Turbo</h4>
              <div className="mt-1 flex gap-1" role="img" aria-label="Level 2 of 4">
                {[0, 1, 2, 3].map((i) => (
                  <span key={i} className={`size-2.5 ${i < 2 ? 'bg-rally' : 'bg-ink/20'}`} />
                ))}
              </div>
              <p className="mt-2 text-xs text-ink/80">Hold to boost on straights.</p>
              <div className="mt-3 flex items-center justify-between gap-2">
                <span className="font-pixel text-[10px]">$2,500</span>
                <button type="button" className="pixel-btn px-3 py-2 text-[10px]">
                  Upgrade
                </button>
              </div>
            </div>
          </Specimen>
          <Specimen name="Carousel dots" code="size-3 bg-rally / bg-ink/30">
            <div className="flex gap-2">
              {[0, 1, 2, 3, 4].map((i) => (
                <span key={i} className={`size-3 ${i === 1 ? 'bg-rally' : 'bg-ink/30'}`} />
              ))}
            </div>
          </Specimen>
        </Grid>
        <Sub>Rules</Sub>
        <Rules
          use={[
            <>Stat bars come straight from the car’s physics, so they never lie.</>,
            <>“Special” for unusual cars instead of a paragraph.</>,
          ]}
          avoid={[<>Marketing copy on cards, or prices without the action next to them.</>]}
        />
      </Section>
    </>
  );
}
