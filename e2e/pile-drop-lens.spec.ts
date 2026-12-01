import { test, expect, type Page } from '@playwright/test';
import { onboard, createTable, draw, PHONE } from './helpers';
import { stripCenters, settle } from './table-helpers';
import { lowContrast } from './contrast';

const deck = (page: Page) => page.getByTestId('pile-Standard 52');
const centerOf = (b: { x: number; y: number; width: number; height: number }) => ({ x: b.x + b.width / 2, y: b.y + b.height / 2 });
const pileCount = async (page: Page, name = 'Standard 52') => Number(await page.getByTestId(`pile-${name}`).locator('.pile-count').innerText());

async function start(browser: any, name: string, scheme: 'light' | 'dark' = 'light') {
  const ctx = await browser.newContext({ ...PHONE, colorScheme: scheme });
  const page = await ctx.newPage();
  await onboard(page, 'Alex');
  await createTable(page, `${name} ${Date.now() % 100000}`, { deck: 'builtin-standard-52' });
  await draw(page, 'Standard 52', 5);
  await expect(page.getByTestId('row-hand').locator('[data-h]')).toHaveCount(5);
  return { ctx, page };
}

/** The faces of the deck from top to bottom: card names for the known ones, 'back' for the rest. */
async function deckOrder(page: Page): Promise<string[]> {
  await deck(page).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Fan out' }).click();
  const labels = await page.getByRole('dialog').locator('[data-h]').evaluateAll((els) => els.map((e) => e.getAttribute('aria-label') ?? ''));
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  return labels.map((l) => (/face-down/i.test(l) ? 'back' : l));
}
const namedAt = (order: string[]) => order.map((l, i) => (l === 'back' ? -1 : i)).filter((i) => i >= 0);

/** Carries the first hand card out of the hand over the deck and holds until the pile has fanned out; the finger stays down. */
async function carryAndHold(page: Page) {
  const hand = (await stripCenters(page, 'row-hand'))[0];
  const target = centerOf((await deck(page).boundingBox())!);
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
  await page.waitForTimeout(450);
  const fan = page.getByTestId('pile-fan-Standard 52');
  await expect(fan).toBeVisible();
  const box = (await fan.boundingBox())!;
  const order = await page.getByTestId('fan-Standard 52').locator('[data-h]').evaluateAll((els) => els.map((e) => e.getAttribute('data-h')));
  const loupe = page.getByTestId('loupe');
  const shown = async () => order.indexOf(await loupe.locator('[data-h]').first().getAttribute('data-h'));
  const moveTo = async (x: number, y = target.y, wait = 50) => {
    await t('touchMove', { x, y });
    await page.waitForTimeout(wait);
  };
  const release = async () => {
    await t('touchEnd');
    await page.waitForTimeout(150);
    await settle(page);
  };
  return { target, box, order, shown, moveTo, release, t };
}

test('a held card fans the pile across the board; the slot is under the finger, from the bottom at the left end to the top at the right end (3.1)', async ({ browser }) => {
  test.setTimeout(120_000);
  const { ctx, page } = await start(browser, 'Pile drop lens');
  const total = await pileCount(page);
  const vp = page.viewportSize()!;

  // pile-fan-order: the right end is the top slot
  let h = await carryAndHold(page);
  expect(h.box.width).toBeGreaterThan(vp.width - 40); // across the board, not squeezed into the pile's zone
  await h.moveTo(h.box.x + h.box.width - 4);
  await h.release();
  expect(await pileCount(page)).toBe(total + 1);
  let named = namedAt(await deckOrder(page));
  expect(named).toEqual([0]);

  // the left end is the bottom slot
  h = await carryAndHold(page);
  await h.moveTo(h.box.x + 2);
  await h.release();
  const order = await deckOrder(page);
  named = namedAt(order);
  expect(named).toHaveLength(2);
  expect(named[1]).toBe(order.length - 1);
  await ctx.close();
});

test('small steps in the lens move one slot each, the loupe follows, resting re-pins the lens, and a drop lands where the loupe pointed (3.1)', async ({ browser }) => {
  test.setTimeout(120_000);
  const { ctx, page } = await start(browser, 'Pile drop lens steps');
  const h = await carryAndHold(page);
  await expect(page.getByTestId('loupe')).toBeVisible();
  const x0 = h.target.x;
  await h.moveTo(x0);
  const s0 = await h.shown();
  await h.moveTo(x0 + 15);
  expect(await h.shown()).toBe(s0 - 1); // right is toward the top
  await h.moveTo(x0 + 30);
  expect(await h.shown()).toBe(s0 - 2);
  await h.moveTo(x0 - 15);
  expect(await h.shown()).toBe(s0 + 1);

  // the finger is on the card in the fan and the fan raises it
  const focused = await page.getByTestId('fan-Standard 52').locator('.lens-focus').first().getAttribute('data-h');
  expect(h.order.indexOf(focused)).toBe(await h.shown());

  // resting far away pins the lens there: 15 px steps are one slot each again
  await h.moveTo(x0 + 110);
  await page.waitForTimeout(450);
  const sr = await h.shown();
  await h.moveTo(x0 + 110 + 15);
  expect(await h.shown()).toBe(sr - 1);
  await h.moveTo(x0 + 110 - 15);
  expect(await h.shown()).toBe(sr + 1);

  // the drop lands at the slot the loupe pointed at: the card shown is the one the dropped card sits above
  const slot = await h.shown();
  await h.release();
  const named = namedAt(await deckOrder(page));
  expect(named).toEqual([slot]);
  await ctx.close();
});

test('the drop stays on the open pile across a neighbouring zone; leaving the row closes the pile; a quick pass drops on top (3.1)', async ({ browser }) => {
  test.setTimeout(120_000);
  const { ctx, page } = await start(browser, 'Pile drop lock');
  const total = await pileCount(page);

  // the Discard pile sits beside the deck: sliding along the fan over it still drops into the deck
  let h = await carryAndHold(page);
  const discard = (await page.getByTestId('pile-Discard').boundingBox())!;
  await h.moveTo(discard.x + discard.width / 2);
  await expect(page.getByTestId('pile-fan-Standard 52')).toBeVisible();
  await h.release();
  expect(await pileCount(page)).toBe(total + 1);
  expect(await pileCount(page, 'Discard')).toBe(0);

  // moving out of the fan's row onto the Table zone closes the pile and drops there
  h = await carryAndHold(page);
  const table = (await page.locator('section.zone[aria-label="Table"]').boundingBox())!;
  await h.moveTo(h.target.x, table.y + table.height / 2);
  await expect(page.getByTestId('pile-fan-Standard 52')).toHaveCount(0);
  await h.release();
  await expect(page.getByTestId('row-Table').locator('[data-h]')).toHaveCount(1);
  expect(await pileCount(page)).toBe(total + 1);

  // a quick pass without holding still drops on top
  const hand = (await stripCenters(page, 'row-hand'))[0];
  const target = centerOf((await deck(page).boundingBox())!);
  const cdp = await page.context().newCDPSession(page);
  const t = (type: string, p?: { x: number; y: number }) => cdp.send('Input.dispatchTouchEvent', { type: type as any, touchPoints: p ? [{ ...p, id: 1 }] : [] });
  await t('touchStart', hand);
  await t('touchMove', { x: hand.x, y: hand.y - 16 });
  await t('touchMove', { x: hand.x, y: hand.y - 40 });
  for (let i = 1; i <= 6; i++) await t('touchMove', { x: hand.x + ((target.x - hand.x) * i) / 6, y: hand.y - 40 + ((target.y - hand.y + 40) * i) / 6 });
  await t('touchEnd');
  await settle(page);
  expect(await pileCount(page)).toBe(total + 2);
  expect(namedAt(await deckOrder(page))[0]).toBe(0);
  await ctx.close();
});

test('the pile collapses after the drop', async ({ browser }) => {
  const { ctx, page } = await start(browser, 'Pile drop collapse');
  const h = await carryAndHold(page);
  await h.release();
  await expect(page.getByTestId('pile-fan-Standard 52')).toHaveCount(0);
  await expect(page.getByTestId('loupe')).toHaveCount(0);
  await ctx.close();
});

for (const scheme of ['light', 'dark'] as const) {
  test(`the board-wide fan for a drop is readable in ${scheme} mode (3.1)`, async ({ browser }) => {
    const { ctx, page } = await start(browser, `Pile drop ${scheme}`, scheme);
    const h = await carryAndHold(page);
    const issues = await lowContrast(page);
    expect(issues, issues.map((i) => `${i.kind} ${i.element} "${i.text}" ${i.ratio} < ${i.required}`).join('\n')).toEqual([]);
    await h.release();
    await ctx.close();
  });
}
