import { test, expect, type Page } from '@playwright/test';
import { newPlayer, createTable, joinTable, draw, PHONE } from './helpers';
import { stripCenters, settle } from './table-helpers';

const centerOf = (b: { x: number; y: number; width: number; height: number }) => ({ x: b.x + b.width / 2, y: b.y + b.height / 2 });
const banner = (p: Page) => p.getByRole('region', { name: 'Viewing another table' });

async function carryToChip(page: Page, chip: string, opts: { hold: boolean }) {
  const hand = (await stripCenters(page, 'row-hand'))[0];
  const target = centerOf((await page.getByTestId(chip).boundingBox())!);
  const cdp = await page.context().newCDPSession(page);
  const t = (type: string, p?: { x: number; y: number }) => cdp.send('Input.dispatchTouchEvent', { type: type as any, touchPoints: p ? [{ ...p, id: 1 }] : [] });
  await t('touchStart', hand);
  await page.waitForTimeout(20);
  await t('touchMove', { x: hand.x, y: hand.y - 16 });
  await page.waitForTimeout(20);
  await t('touchMove', { x: hand.x, y: hand.y - 40 });
  for (let i = 1; i <= 8; i++) {
    await page.waitForTimeout(15);
    await t('touchMove', { x: hand.x + ((target.x - hand.x) * i) / 8, y: hand.y - 40 + ((target.y - hand.y + 40) * i) / 8 });
  }
  if (opts.hold) await page.waitForTimeout(450);
  return { t, at: async (x: number, y: number) => t('touchMove', { x, y }) };
}

test('holding a carried card over a player\'s chip opens their table; a drop on their per-player zone passes the card and the view returns (2.1)', async ({ browser }) => {
  test.setTimeout(120_000);
  const alex = await newPlayer(browser, 'Alex', PHONE);
  const mike = await newPlayer(browser, 'Mike', PHONE);
  const name = `Hold view ${Date.now() % 100000}`;
  await createTable(alex.page, name, { deck: 'builtin-standard-52' });
  // a per-player zone: each player gets their own Tableau
  await alex.page.getByRole('button', { name: 'Table settings' }).click();
  await alex.page.getByLabel('New zone name').fill('Tableau');
  await alex.page.getByLabel('One per player (each player gets their own copy)').check();
  await alex.page.getByRole('button', { name: 'Add', exact: true }).click();
  await alex.page.keyboard.press('Escape');
  await joinTable(mike.page, name);
  await draw(alex.page, 'Standard 52', 4);
  await expect(banner(alex.page)).toHaveCount(0);

  // hold over Mike's chip: his table opens; drop on his Tableau
  let c = await carryToChip(alex.page, 'seat-Mike', { hold: true });
  await expect(banner(alex.page)).toContainText('Mike');
  const tableau = alex.page.locator('section.zone[aria-label="Tableau"]');
  await expect(tableau).toBeVisible();
  const zb = centerOf((await tableau.boundingBox())!);
  await c.at(zb.x, zb.y);
  await alex.page.waitForTimeout(100);
  await c.t('touchEnd');
  await settle(alex.page);
  await expect(mike.page.getByTestId('row-Tableau').locator('[data-h]')).toHaveCount(1); // passed into Mike's Tableau
  await expect(banner(alex.page)).toHaveCount(0); // back on my own table
  await expect(alex.page.getByTestId('row-hand').locator('[data-h]')).toHaveCount(3);
  await expect(alex.page.getByTestId('row-Tableau').locator('[data-h]')).toHaveCount(0); // my own Tableau is untouched

  // passing over a chip without holding does not switch; releasing on the chip passes to Mike's hand
  c = await carryToChip(alex.page, 'seat-Mike', { hold: false });
  await expect(banner(alex.page)).toHaveCount(0);
  await c.t('touchEnd');
  await settle(alex.page);
  await expect(mike.page.getByTestId('row-hand').locator('[data-h]')).toHaveCount(1);
  await expect(alex.page.getByTestId('row-hand').locator('[data-h]')).toHaveCount(2);

  // holding over my own chip while Mike's table is shown returns early, and the drag carries on to a shared zone
  c = await carryToChip(alex.page, 'seat-Mike', { hold: true });
  await expect(banner(alex.page)).toContainText('Mike');
  const mine = centerOf((await alex.page.getByTestId('seat-Alex').boundingBox())!);
  await c.at(mine.x, mine.y);
  await alex.page.waitForTimeout(450);
  await expect(banner(alex.page)).toHaveCount(0);
  const table = alex.page.locator('section.zone[aria-label="Table"]');
  const tb = centerOf((await table.boundingBox())!);
  await c.at(tb.x, tb.y);
  await alex.page.waitForTimeout(100);
  await c.t('touchEnd');
  await settle(alex.page);
  await expect(alex.page.getByTestId('row-Table').locator('[data-h]')).toHaveCount(1);
  await expect(alex.page.getByTestId('row-hand').locator('[data-h]')).toHaveCount(1);
  await alex.ctx.close();
  await mike.ctx.close();
});
