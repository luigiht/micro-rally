import { PaceNoteIcon } from '@/components/hud/PaceNoteIcon';
import { PixelIcon } from '@/components/hud/PixelIcon';
import { PAD_BUTTON } from '@/components/hud/touchPad';
import { C, Grid, Rules, Section, Specimen } from './dsParts';

/*
 * The HUD reads the live stage stores, so these specimens rebuild its parts
 * with the same classes and glyphs (StageHud, StageProgress, PaceNoteCallout,
 * SpeedReadout, HudToolbar, TouchControls) over a still of a stage.
 */

function Progress({ touch = false }: { touch?: boolean }) {
  return (
    <div className={`absolute top-4 left-4 w-3 ${touch ? 'bottom-24' : 'bottom-20'}`}>
      <div className="pixel-tag absolute inset-0 overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-[38%] bg-rally" />
        {[20, 45, 70].map((g, i) => (
          <span
            key={g}
            className={`absolute inset-x-0 h-0.5 ${i < 1 ? 'bg-paper' : 'bg-ink/50'}`}
            style={{ top: `${g}%` }}
          />
        ))}
      </div>
      <span className="absolute top-[38%] left-full ml-0.5 -translate-y-1/2 text-ink">
        <PixelIcon name="pointer" />
      </span>
    </div>
  );
}

function PaceCall({ size = 'size-15' }: { size?: string }) {
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="flex items-center gap-1">
        <PaceNoteIcon grade={4} side="left" className={size} />
        <span className="pixel-tag px-1.5 py-1 text-[10px]">into</span>
        <PaceNoteIcon grade={2} side="right" className="size-10" />
      </div>
      <p className="pixel-tag px-2 py-1 text-[10px]">80 m</p>
    </div>
  );
}

function DesktopHud() {
  return (
    <>
      <Progress />
      <div className="absolute inset-0 flex flex-col items-center p-4 font-pixel text-ink">
        <p className="pixel-box px-4 py-2 text-2xl leading-none">1:07.42</p>
        <p className="pixel-tag mt-4 px-2 py-1 text-[10px]">Checkpoint 2/5</p>
        <div className="mt-3">
          <PaceCall />
        </div>
      </div>
      <div className="absolute top-4 right-4 flex gap-3">
        <span className="pixel-btn-ghost inline-flex items-center gap-2 p-3 md:px-4">
          <PixelIcon name="settings" />
          <span className="max-md:sr-only">Settings</span>
        </span>
        <span className="pixel-btn-ghost inline-flex items-center gap-2 p-3 md:px-4">
          <PixelIcon name="game" />
          <span className="max-md:sr-only">Game</span>
        </span>
      </div>
      <div className="absolute bottom-6 left-6 flex items-center gap-2 font-pixel">
        <p className="pixel-box px-4 py-3 text-sm">Money $3,450</p>
        <span className="pixel-btn-ghost inline-flex items-center gap-2 p-3">
          <PixelIcon name="garage" />
          Garage
        </span>
      </div>
      <div className="pixel-box absolute right-6 bottom-6 px-4 py-3 text-right font-pixel">
        <p className="text-3xl leading-none">
          87<span className="ml-2 text-[10px]">km/h</span>
        </p>
        <p className="mt-2 text-xs">Gear 3</p>
      </div>
    </>
  );
}

function TouchHud() {
  const pad = (icon: Parameters<typeof PixelIcon>[0]['name'], label: string) => (
    <span role="img" aria-label={label} className={`${PAD_BUTTON} grid`}>
      <PixelIcon name={icon} className="size-6" />
    </span>
  );
  return (
    <>
      <Progress touch />
      <div className="absolute top-4 left-12 flex flex-col items-start gap-3 font-pixel text-ink">
        <p className="pixel-box flex h-14 items-center px-3 text-2xl leading-none">1:07.42</p>
        <div className="flex gap-2">
          <p className="pixel-tag flex items-center gap-1.5 px-2 py-1 text-[10px]">
            <PixelIcon name="checkpoint" className="size-4" />
            2/5
          </p>
          <p className="pixel-box flex items-center gap-1.5 px-2 py-1 text-[10px]">
            <PixelIcon name="money" className="size-4" />
            $3,450
          </p>
        </div>
        <PaceCall size="size-12" />
      </div>
      <div className="absolute top-4 right-4 flex gap-3">
        {pad('respawn', 'Back to checkpoint')}
        {pad('pause', 'Pause')}
      </div>
      <div className="absolute bottom-4 left-4 flex gap-3">
        {pad('left', 'Steer left')}
        {pad('right', 'Steer right')}
      </div>
      <div className="absolute right-4 bottom-4 flex flex-col items-end gap-3">
        {pad('handbrake', 'Handbrake')}
        <div className="flex gap-3">
          {pad('down', 'Brake')}
          {pad('up', 'Gas')}
        </div>
      </div>
      <div className="pixel-box absolute bottom-4 left-1/2 flex h-14 -translate-x-1/2 flex-col justify-center px-3 text-center font-pixel">
        <p className="text-xl leading-none">
          87<span className="ml-2 text-[10px]">km/h</span>
        </p>
        <p className="mt-2 text-xs">Gear 3</p>
      </div>
    </>
  );
}

export function HudSections() {
  return (
    <Section
      id="hud"
      title="Driving HUD"
      lede="Everything the driver needs, at the edges of the screen. The layout follows the pointer, not the width: touch screens get the pads and a compact top-left stack."
    >
      <Grid>
        <Specimen
          name="Desktop, keyboard or controller"
          code="StageHud · StageProgress · PaceNoteCallout · HudToolbar · SpeedReadout"
          backdrop="scene"
          wide
          tall
        >
          <DesktopHud />
        </Specimen>
        <Specimen
          name="Phone held sideways · coarse pointer"
          code="coarse: variants · TouchControls · PAD_BUTTON"
          backdrop="scene"
          wide
          tall
        >
          <TouchHud />
        </Specimen>
      </Grid>
      <Rules
        use={[
          <>
            Corners for status, the top centre for the clock and the co-driver, the bottom for speed
            and pads.
          </>,
          <>
            Words become glyphs on touch (<C>checkpoint</C>, <C>money</C>); the words stay for
            screen readers.
          </>,
          <>
            Pads 56 px, 16 px from the edges, 12 px apart; the clock and speed line up with the
            pads’ faces.
          </>,
          <>
            The HUD updates at most 10 times a second, and respects the safe areas (<C>hud-frame</C>
            ).
          </>,
        ]}
        avoid={[
          <>Anything in the middle third while driving, except the countdown.</>,
          <>A control only one input can reach: R on the keyboard is the respawn pad on touch.</>,
        ]}
      />
    </Section>
  );
}
