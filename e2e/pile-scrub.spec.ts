import { test, expect, type Page } from '@playwright/test';
import { onboard, createTable, draw, PHONE } from './helpers';
import { lowContrast } from './contrast';

async function start(browser: any, name: string, mode: 'second-finger' | 'stay' = 'second-finger', scheme: 'light' | 'dark' = 'light') {
  const ctx = await browser.newContext({ ...PHONE, colorScheme: scheme });
  await ctx.addInitScript((m: string) => localStorage.setItem('vct.loupeMode', m), mode);
  const page = await ctx.newPage();
  await onboard(page, 'Alex');
  await createTable(page, `${name} ${Date.now() % 100000}`, { deck: 'builtin-standard-52' });
  const pile = page.getByTestId('pile-Standard 52');
  await expect(pile).toBeVisible();
  return { ctx, page, pile };
}

const centerOf = (b: { x: number; y: number; width: number; height: number }) => ({ x: b.x + b.width / 2, y: b.y + b.height / 2 });
const f = (p: { x: number; y: number }, id = 1) => ({ ...p, id });

async function scrubOver(page: Page, pile: ReturnType<Page['getByTestId']>) {
  const c = centerOf((await pile.boundingBox())!);
  const cdp = await page.context().newCDPSession(page);
  const touch = (type: string, points: { x: number; y: number; id: number }[]) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points });
  await touch('touchStart', [f(c)]);
  await touch('touchMove', [f({ x: c.x + 12, y: c.y })]);
  await touch('touchMove', [f({ x: c.x + 90, y: c.y })]);
  return { c, touch };
}

test('sliding across a pile fans it out in place and scrubs it; it collapses on release; a pull still takes the top card (3.1)', async ({ browser }) => {
  const { ctx, page, pile } = await start(browser, 'Pile scrub');
  const before = await pile.locator('.pile-count').textContent();
  const { c, touch } = await scrubOver(page, pile);
  const loupe = page.getByTestId('loupe');
  await expect(loupe).toBeVisible();
  await expect(page.getByTestId('pile-fan-Standard 52')).toBeVisible();
  // the fan holds every card of the pile
  await expect(page.getByTestId('fan-Standard 52').locator('[data-h]')).toHaveCount(52);
  await touch('touchMove', [f({ x: c.x + 160, y: c.y })]);
  await touch('touchEnd', []);
  await expect(loupe).toHaveCount(0);
  await expect(page.getByTestId('pile-fan-Standard 52')).toHaveCount(0);
  await expect(pile.locator('.pile-count')).toHaveText(before!); // nothing changed

  // a pull (up) takes the top card as before: no loupe, no fan
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [f(c)] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [f({ x: c.x + 2, y: c.y - 14 })] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [f({ x: c.x + 2, y: c.y - 60 })] });
  await expect(page.getByTestId('loupe')).toHaveCount(0);
  await expect(page.getByTestId('pile-fan-Standard 52')).toHaveCount(0);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await ctx.close();
});

test('See face-down: a second finger on the chip shows faces and logs one peek; it is off again for the next scrub and cleared when the scrub ends (3.1)', async ({ browser }) => {
  const { ctx, page, pile } = await start(browser, 'Face down');
  const { c, touch } = await scrubOver(page, pile);
  const loupe = page.getByTestId('loupe');
  await expect(loupe).toBeVisible();
  await expect(loupe).toHaveAttribute('aria-label', 'Face-down card');
  const chip = page.getByTestId('see-face-down');
  await expect(chip).toBeVisible();
  await expect(chip).toHaveAttribute('aria-pressed', 'false');

  // a pause peeks at the card's details: the chip must not sit on top of its text
  await expect(page.getByTestId('loupe-details')).toBeVisible({ timeout: 3000 });
  const cb = (await chip.boundingBox())!;
  const db = (await page.getByTestId('loupe-details').boundingBox())!;
  const overlap = cb.x < db.x + db.width && cb.x + cb.width > db.x && cb.y < db.y + db.height && cb.y + cb.height > db.y;
  expect(overlap, `chip ${JSON.stringify(cb)} details ${JSON.stringify(db)}`).toBe(false);

  // the second finger taps the chip while the first keeps scrubbing
  const at = centerOf((await chip.boundingBox())!);
  await touch('touchStart', [f({ x: c.x + 90, y: c.y }), f(at, 2)]);
  await page.waitForTimeout(60);
  await touch('touchEnd', [f(at, 2)]);
  await expect(chip).toHaveAttribute('aria-pressed', 'true');
  await expect(loupe).not.toHaveAttribute('aria-label', 'Face-down card'); // the face is shown now
  await touch('touchMove', [f({ x: c.x + 140, y: c.y })]);
  await expect(loupe).not.toHaveAttribute('aria-label', 'Face-down card');

  // one peek line in the log (others see "Alex peeked at 52 cards in Standard 52")
  await touch('touchEnd', []);
  await expect(loupe).toHaveCount(0);
  await page.getByRole('button', { name: 'Log', exact: true }).click();
  await expect(page.getByLabel("Table log").locator("li").filter({ hasText: /You peeked at / })).toHaveCount(1);
  await page.keyboard.press('Escape');

  // a new scrub starts with the chip off, and the cards are face-down for me again
  const second = await scrubOver(page, pile);
  await expect(page.getByTestId('loupe')).toHaveAttribute('aria-label', 'Face-down card');
  await expect(page.getByTestId('see-face-down')).toHaveAttribute('aria-pressed', 'false');
  await second.touch('touchEnd', []);
  await ctx.close();
});

test('stay open: the loupe keeps a See face-down button, and it clears when the viewing ends (3.1)', async ({ browser }) => {
  const { ctx, page, pile } = await start(browser, 'Face down stay', 'stay');
  const { touch } = await scrubOver(page, pile);
  await touch('touchEnd', []);
  const loupe = page.getByTestId('loupe');
  await expect(loupe).toBeVisible(); // stays open after release
  const button = page.getByTestId('see-face-down');
  await expect(button).toBeVisible();
  await button.click();
  await expect(button).toHaveAttribute('aria-pressed', 'true');
  await expect(loupe).not.toHaveAttribute('aria-label', 'Face-down card');
  await page.getByRole('button', { name: 'Close loupe' }).click();
  await expect(loupe).toHaveCount(0);
  // viewing again: off, and face-down
  const again = await scrubOver(page, pile);
  await again.touch('touchEnd', []);
  await expect(page.getByTestId('see-face-down')).toHaveAttribute('aria-pressed', 'false');
  await expect(page.getByTestId('loupe')).toHaveAttribute('aria-label', 'Face-down card');
  await ctx.close();
});

for (const scheme of ['light', 'dark'] as const) {
  test(`the chip and the fanned pile are readable in ${scheme} mode (3.1)`, async ({ browser }) => {
    const { ctx, page, pile } = await start(browser, `Chip ${scheme}`, 'second-finger', scheme);
    await scrubOver(page, pile);
    await expect(page.getByTestId('see-face-down')).toBeVisible();
    const issues = await lowContrast(page);
    expect(issues, issues.map((i) => `${i.kind} ${i.element} "${i.text}" ${i.ratio} < ${i.required}`).join('\n')).toEqual([]);
    await ctx.close();
  });
}

test('a 52-card pile is scrubbed by position over the whole board: edge to edge, fine steps in the lens, re-pinned by a rest (3.1)', async ({ browser }) => {
  const { ctx, page, pile } = await start(browser, 'Pile lens');
  const { c, touch } = await scrubOver(page, pile);
  const fan = page.getByTestId('pile-fan-Standard 52');
  await expect(fan).toBeVisible();
  const box = (await fan.boundingBox())!;
  const vp = page.viewportSize()!;
  expect(box.width).toBeGreaterThan(vp.width - 40); // across the board, not squeezed into the pile's zone
  const order = await page.getByTestId('fan-Standard 52').locator('[data-h]').evaluateAll((els) => els.map((e) => e.getAttribute('data-h')));
  expect(order).toHaveLength(52);
  const loupe = page.getByTestId('loupe');
  const shown = async () => order.indexOf(await loupe.locator('[data-h]').first().getAttribute('data-h'));
  const moveTo = async (x: number, wait = 50) => {
    await touch('touchMove', [f({ x, y: c.y })]);
    await page.waitForTimeout(wait);
  };

  // the card under the finger is highlighted in the fan and shown in the loupe
  await moveTo(c.x + 10);
  const focused = await page.getByTestId('fan-Standard 52').locator('.lens-focus').first().getAttribute('data-h');
  expect(order.indexOf(focused)).toBe(await shown());

  // pile-fan-order: the top card (the first in the DOM list) is at the right end, so sliding right goes toward the top.
  // fine steps inside the lens: 15 px is one card either way from where the press landed
  await moveTo(c.x);
  const c0 = await shown();
  await moveTo(c.x + 15);
  expect(await shown()).toBe(c0 - 1);
  await moveTo(c.x + 30);
  expect(await shown()).toBe(c0 - 2);
  await moveTo(c.x - 15);
  expect(await shown()).toBe(c0 + 1);

  // the whole pile in one slide: the left end is the deepest card, the right end the top card, in order
  await moveTo(box.x + 2);
  expect(await shown()).toBe(51);
  let prev = 51;
  for (let x = box.x + 2; x <= box.x + box.width - 60; x += 14) {
    await moveTo(x, 20);
    const i = await shown();
    expect(i, `at ${Math.round(x)}`).toBeLessThanOrEqual(prev);
    prev = i;
  }
  await moveTo(box.x + box.width - 4);
  expect(await shown()).toBe(0);

  // resting far from the press pins the lens there: 15 px steps are one card each again
  await moveTo(c.x + 120);
  await page.waitForTimeout(450);
  const cr = await shown();
  await moveTo(c.x + 120 + 15);
  expect(await shown()).toBe(cr - 1);
  await moveTo(c.x + 120 - 15);
  expect(await shown()).toBe(cr + 1);
  await touch('touchEnd', []);
  await ctx.close();
});

test('pile-fan-order: the fan is a tray in the zone\'s style over the pile\'s row, the top card is painted on top, and nothing moves (3.1)', async ({ browser }) => {
  const { ctx, page, pile } = await start(browser, 'Pile tray');
  const neighbour = page.locator('section.zone').first();
  const zoneBefore = await page.locator('section.zone', { has: pile }).boundingBox();
  const { touch } = await scrubOver(page, pile);
  const fan = page.getByTestId('pile-fan-Standard 52');
  await expect(fan).toBeVisible();
  // a tray styled as a zone: the zone's own dashed border and colour bar, and its name inside
  await expect(fan).toHaveClass(/fan-tray/);
  await expect(fan.locator('.zone-name')).toHaveText('Standard 52');
  const tray = (await fan.boundingBox())!;
  const z = zoneBefore!;
  expect(Math.abs(tray.y - z.y)).toBeLessThan(2);
  expect(Math.abs(tray.height - z.height)).toBeLessThan(2);
  // nothing moved under it
  expect(await page.locator('section.zone', { has: pile }).boundingBox()).toEqual(zoneBefore);
  void neighbour;
  // the top card is on top of the deeper ones
  const z0 = await page.getByTestId('fan-Standard 52').locator('[data-h]').first().evaluate((e) => Number(getComputedStyle(e).zIndex));
  const z51 = await page.getByTestId('fan-Standard 52').locator('[data-h]').last().evaluate((e) => Number(getComputedStyle(e).zIndex));
  expect(z0).toBeGreaterThan(z51);
  await touch('touchEnd', []);
  await ctx.close();
});

test('pile-fan-order: a small pile is an even spread with no gap wider than a card, the top card at the right end (3.1)', async ({ browser }) => {
  const { ctx, page, pile } = await start(browser, 'Pile small');
  await draw(page, 'Standard 52', 45);
  await expect(pile.locator('.pile-count')).toHaveText('7');
  const { touch } = await scrubOver(page, pile);
  const cards = page.getByTestId('fan-Standard 52').locator('[data-h]');
  await expect(cards).toHaveCount(7);
  // the card under the finger is enlarged, so measure slots by where each card's layout box starts
  const xs = await cards.evaluateAll((els) => els.map((e) => (e as HTMLElement).offsetLeft));
  const w = (await cards.first().boundingBox())!.width;
  // DOM order is top first, so the top card is the right-most and the gaps between neighbours are equal
  const sorted = [...xs].sort((a, b) => a - b);
  expect(xs[0]).toBe(sorted[6]);
  const steps = sorted.slice(1).map((x, i) => x - sorted[i]);
  for (const s of steps) {
    expect(s).toBeGreaterThan(5);
    expect(s).toBeLessThanOrEqual(w + 1);
    expect(Math.abs(s - steps[0])).toBeLessThan(1.5);
  }
  await touch('touchEnd', []);
  await ctx.close();
});
