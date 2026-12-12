import { expect, test, type Page } from '@playwright/test';
import { CANVAS, randomGameId } from './helpers';

/** From the splash into the Career's hub, under a new game or `gameId`. */
async function openCareer(page: Page, gameId?: string): Promise<void> {
  await page.goto('/game');
  await page.getByRole('button', { name: 'Career' }).click();
  await page.getByLabel('Driver name').fill('Career Tester');
  if (gameId) await page.getByLabel('Game ID', { exact: true }).fill(gameId);
  await page.getByRole('button', { name: /^(Drive|Continue)$/ }).click();
  await expect(page.getByTestId('career-hub')).toBeVisible();
}

test('a new Career opens on the first region and its first stage', async ({ page }) => {
  await openCareer(page);
  const regions = page.getByTestId('career-regions').getByRole('button');
  await expect(regions).toHaveCount(10);
  await expect(regions.first()).toBeEnabled();
  await expect(regions.nth(1)).toBeDisabled();
  await expect(page.getByTestId('career-stages').getByRole('button')).toHaveCount(10);
  await expect(page.getByTestId('career-money')).toHaveText('$0');

  // Drive stage 1, then come back to the hub from the Game panel.
  await page.getByTestId('career-drive').click();
  await expect(page.locator(CANVAS)).toBeVisible();
  await page.getByRole('button', { name: 'Game' }).click();
  await page
    .getByRole('dialog', { name: 'Game' })
    .getByRole('button', { name: 'Career hub' })
    .click();
  await expect(page.getByTestId('career-hub')).toBeVisible();
});

test('a saved Career keeps its own wallet and shows its standings; free play is untouched', async ({
  page,
  request,
}) => {
  const gameId = randomGameId();
  const save = {
    version: 17,
    gameId,
    driverName: 'Career Tester',
    gameSeed: 7,
    money: 4321,
    stageIndex: 3,
    records: {},
    carId: 'hatchback',
    ownedCars: ['hatchback'],
    upgrades: {},
    career: {
      wallet: { money: 900, carId: 'hatchback', ownedCars: ['hatchback'], upgrades: {} },
      results: { 0: { best: 70, splits: [70], attempts: 1 } },
      unlocked: 0,
      trophies: [],
      lastStage: 0,
    },
    updatedAt: Date.now(),
  };
  const put = await request.put(`/api/games/${gameId}`, { data: save });
  expect(put.ok(), await put.text()).toBeTruthy();

  await openCareer(page, gameId);
  await expect(page.getByTestId('career-money')).toHaveText('$900');
  await expect(page.getByTestId('career-standings')).toBeVisible();
  await expect(page.getByTestId('career-standings').getByRole('row')).toHaveCount(11);
  // Stage 1 has a result, so driving it again shows its entry fee; stage 2 is open.
  await expect(page.getByTestId('career-drive')).toHaveText(/entry fee/i);
  await page.getByTestId('career-stages').getByRole('button').nth(1).click();
  await expect(page.getByTestId('career-drive')).toHaveText(/^Drive$/i);

  // Leave, and free play continues with its own money.
  await page.getByRole('button', { name: 'Exit game' }).click();
  await page.getByRole('button', { name: 'Free play' }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.locator(CANVAS)).toBeVisible();
  await expect(page.getByTestId('money')).toHaveText(/4,321/);
});
