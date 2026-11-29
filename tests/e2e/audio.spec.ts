import { expect, test, type Page } from '@playwright/test';
import { startGame } from './helpers';

const debug = (page: Page) => page.evaluate(() => window.__microRallyAudio?.() ?? null);

test('sound starts on the first gesture, follows Settings, mutes with M and is remembered', async ({
  page,
}) => {
  await startGame(page);
  // Clicking Drive was the gesture: the context runs and the drive is a stage.
  await expect.poll(async () => (await debug(page))?.state).toBe('running');
  await expect.poll(async () => (await debug(page))?.scene).toBe('stage');

  await page.getByRole('button', { name: 'Settings' }).click();
  const dialog = page.getByRole('dialog', { name: 'Settings' });
  // A panel pauses the drive: the car falls silent.
  await expect.poll(async () => (await debug(page))?.drive.engine ?? 1).toBeLessThan(0.05);

  // The driving slider sets the car's buses (gain is the slider squared) and leaves the ambience.
  const ambienceBefore = (await debug(page))?.buses.ambience;
  await dialog.getByRole('slider', { name: 'Driving volume' }).fill('50');
  await expect.poll(async () => (await debug(page))?.buses.engine).toBeCloseTo(0.25, 2);
  expect((await debug(page))?.buses.ambience).toBeCloseTo(ambienceBefore ?? -1, 3);

  // The ambient slider has the ambience and crowds, kept under the car: 0.6 of its own level.
  await dialog.getByRole('slider', { name: 'Ambient volume' }).fill('50');
  await expect.poll(async () => (await debug(page))?.buses.ambience).toBeCloseTo(0.15, 2);
  await dialog.getByRole('checkbox', { name: 'Ambient volume on' }).uncheck();
  await expect.poll(async () => (await debug(page))?.buses.ambience ?? 1).toBeLessThan(0.01);
  await dialog.getByRole('checkbox', { name: 'Ambient volume on' }).check();

  // The music has its own slider, playing the game's tracks.
  await expect(dialog.getByRole('slider', { name: 'Music volume' })).toBeVisible();
  // Music off greys out its slider and its While driving switch.
  const whileDriving = dialog.getByRole('switch', { name: 'Music while driving' });
  await dialog.getByRole('checkbox', { name: 'Music volume on' }).uncheck();
  await expect(whileDriving).toBeDisabled();
  await dialog.getByRole('checkbox', { name: 'Music volume on' }).check();
  await expect(whileDriving).toBeEnabled();

  // Its toggle silences the drive; the general toggle and M mute everything.
  await dialog.getByRole('checkbox', { name: 'Driving volume on' }).uncheck();
  await expect.poll(async () => (await debug(page))?.buses.effects ?? 1).toBeLessThan(0.01);
  await dialog.getByRole('checkbox', { name: 'Driving volume on' }).check();
  await dialog.getByRole('checkbox', { name: 'General volume on' }).uncheck();
  await expect.poll(async () => (await debug(page))?.master ?? 1).toBeLessThan(0.01);
  // General off greys out the other channels' toggles and the While driving switch.
  for (const name of ['Ambient volume on', 'Driving volume on', 'Music volume on'])
    await expect(dialog.getByRole('checkbox', { name })).toBeDisabled();
  await expect(dialog.getByRole('switch', { name: 'Music while driving' })).toBeDisabled();
  await page.keyboard.press('Escape');
  await page.keyboard.press('KeyM');
  await expect.poll(async () => (await debug(page))?.master ?? 0).toBeGreaterThan(0.3);

  // Saved on this device.
  const saved = await page.evaluate(() => localStorage.getItem('micro-rally:settings'));
  const audio = JSON.parse(saved ?? '{}').audio;
  expect(audio.driving).toBe(0.5);
  expect(audio.ambient).toBe(0.5);
});

test('the CC0 ambience recordings are served and decode', async ({ page }) => {
  await page.goto('/game');
  const durations = await page.evaluate(async () => {
    const out: number[] = [];
    for (const id of ['forest', 'coastal', 'cheer']) {
      const res = await fetch(`/audio/ambience/${id}.m4a`);
      const ctx = new OfflineAudioContext(1, 44100, 44100);
      out.push((await ctx.decodeAudioData(await res.arrayBuffer())).duration);
    }
    return out;
  });
  for (const d of durations) expect(d).toBeGreaterThan(3);
});

test('the sound settings are saved with the Game ID and come back on another device', async ({
  page,
  browser,
}) => {
  await startGame(page);
  await expect(page).toHaveURL(/game=/);
  const id = new URL(page.url()).searchParams.get('game')!;
  await page.getByRole('button', { name: 'Settings' }).click();
  const dialog = page.getByRole('dialog', { name: 'Settings' });
  await dialog.getByRole('slider', { name: 'Ambient volume' }).fill('20');
  await dialog.getByRole('switch', { name: 'Music while driving' }).uncheck();
  // The autosave uploads a few seconds after the change.
  await expect
    .poll(
      async () => {
        const res = await page.request.get(`/api/games/${id}`);
        return res.ok() ? (await res.json()).audio?.ambient : null;
      },
      { timeout: 15_000 },
    )
    .toBe(0.2);

  // A fresh browser (no local settings) continuing the game gets them back. The first page
  // closes so the two software-rendered games don't share the CPU.
  await page.close();
  const other = await browser.newContext();
  const page2 = await other.newPage();
  await startGame(page2, `/game?game=${id}`);
  await page2.getByRole('button', { name: 'Settings' }).click();
  const dialog2 = page2.getByRole('dialog', { name: 'Settings' });
  await expect(dialog2.getByRole('slider', { name: 'Ambient volume' })).toHaveValue('20');
  await expect(dialog2.getByRole('switch', { name: 'Music while driving' })).not.toBeChecked();
  await other.close();
});
