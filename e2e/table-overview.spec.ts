import { test, expect, type Locator, type Page } from '@playwright/test';
import { newPlayer, createTable, joinTable, draw, PHONE } from './helpers';
import { stripCenters, touchPath, line } from './table-helpers';
import { lowContrast } from './contrast';

async function selectHandCard(page: Page, i: number) {
  const pts = await stripCenters(page, 'row-hand');
  await page.touchscreen.tap(pts[i].x, pts[i].y);
}
const faceUp = (row: Locator) => row.locator('[data-h]').evaluateAll((els) => els.filter((e) => !/face-down/i.test(e.getAttribute('aria-label') ?? '')).length);
const total = (row: Locator) => row.locator('[data-h]').count();
const shownRow = (page: Page, player: string) => page.getByTestId(`ov-player-${player}`).getByTestId('ov-row-Shown to everyone');

test('the overview lists everything public, hides hands and private cards, is read-only, live, and closes back to the table (3.1)', async ({ browser }) => {
  test.setTimeout(120_000);
  const { ctx: c1, page: alex } = await newPlayer(browser, 'Alex', PHONE);
  const name = `Overview ${Date.now() % 100000}`;
  await createTable(alex, name, { deck: 'builtin-standard-52' });
  const { ctx: c2, page: sam } = await newPlayer(browser, 'Sam', PHONE);
  await joinTable(sam, name);
  const { ctx: c3, page: kim } = await newPlayer(browser, 'Kim', PHONE);
  await joinTable(kim, name);
  await draw(alex, 'Standard 52', 4);
  await draw(sam, 'Standard 52', 2);
  await draw(kim, 'Standard 52', 1);

  // Alex shows one card to everyone and one only to Sam, and puts one on the Table face up
  await selectHandCard(alex, 0);
  await alex.getByRole('button', { name: 'Actions…' }).click();
  await alex.getByRole('button', { name: 'Show to…' }).click();
  await alex.getByRole('dialog').getByRole('button', { name: 'Everyone' }).click();
  await selectHandCard(alex, 1);
  await alex.getByRole('button', { name: 'Actions…' }).click();
  await alex.getByRole('button', { name: 'Show to…' }).click();
  await alex.getByRole('dialog').getByRole('button', { name: 'Sam', exact: true }).click();
  await selectHandCard(alex, 2);
  await alex.getByRole('button', { name: 'Actions…' }).click();
  await alex.getByRole('button', { name: 'Move to…' }).click();
  await alex.getByRole('dialog').getByRole('button', { name: 'Table', exact: true }).click();
  await expect(alex.getByTestId('row-Table').locator('[data-h]')).toHaveCount(1);

  // Kim keeps a card selected, opens the overview
  await selectHandCard(kim, 0);
  await expect(kim.getByTestId('selection-count')).toHaveText('1 selected');
  await kim.getByTestId('overview-btn').click();
  const ov = kim.getByTestId('overview');
  await expect(ov).toBeVisible();

  // sections in order: on the table, players, counters, notes
  const heads = await ov.locator('h3').allTextContents();
  expect(heads).toEqual(['On the table', 'Players', 'Counters', 'Notes']);
  await expect(ov.getByTestId('ov-zone-Table')).toBeVisible();
  await expect(ov.getByTestId('ov-pile-Standard 52')).toBeVisible();
  await expect(ov.getByTestId('ov-pile-Discard').locator('.pile-count')).toHaveText('0');

  // hands are counts
  await expect(ov.getByTestId('ov-hand-Alex')).toContainText('3 in hand');
  await expect(ov.getByTestId('ov-hand-Sam')).toContainText('2 in hand');
  await expect(ov.getByTestId('ov-hand-Kim')).toContainText('1 in hand');
  // Alex's block: exactly the one card shown to everyone, not the one shown only to Sam
  expect(await total(shownRow(kim, 'Alex'))).toBe(1);
  expect(await faceUp(shownRow(kim, 'Alex'))).toBe(1);
  // the card on the Table is shown face up
  expect(await faceUp(ov.getByTestId('ov-row-Table'))).toBe(1);

  // Sam was shown a second card privately, but the overview still shows only the public one
  await sam.getByTestId('overview-btn').click();
  expect(await total(shownRow(sam, 'Alex'))).toBe(1);

  // read-only: dragging a card in the overview moves nothing and sends no action
  const pts = await stripCenters(kim, 'ov-row-Table');
  await touchPath(kim, [pts[0], ...line(pts[0], { x: pts[0].x, y: pts[0].y - 120 })]);
  await expect(alex.getByTestId('row-Table').locator('[data-h]')).toHaveCount(1);
  await expect(kim.getByTestId('selection-count')).toHaveText('1 selected');

  // live: Alex discards a card; Kim's open overview shows the pile grow
  await selectHandCard(alex, 0);
  await alex.getByRole('button', { name: 'Actions…' }).click();
  await alex.getByRole('button', { name: 'Move to…' }).click();
  await alex.getByRole('dialog').getByRole('button', { name: 'Discard', exact: true }).click();
  await expect(ov.getByTestId('ov-pile-Discard').locator('.pile-count')).toHaveText('1');

  // closing returns to the table with the selection kept
  await kim.getByRole('button', { name: 'Close overview' }).click();
  await expect(ov).toHaveCount(0);
  await expect(kim.getByTestId('selection-count')).toHaveText('1 selected');
  await c1.close();
  await c2.close();
  await c3.close();
});

test('a spectator can open the overview and sees the public table (3.1)', async ({ browser }) => {
  const { ctx: c1, page: alex } = await newPlayer(browser, 'Alex', PHONE);
  const name = `Overview watch ${Date.now() % 100000}`;
  await createTable(alex, name, { deck: 'builtin-standard-52' });
  await draw(alex, 'Standard 52', 3);
  const { ctx: c2, page: spec } = await newPlayer(browser, 'Wes', PHONE);
  await joinTable(spec, name, { spectate: true });
  await spec.getByTestId('overview-btn').click();
  const ov = spec.getByTestId('overview');
  await expect(ov.getByTestId('ov-hand-Alex')).toContainText('3 in hand');
  await expect(ov.getByTestId('ov-player-Alex')).toBeVisible();
  await c1.close();
  await c2.close();
});

for (const scheme of ['light', 'dark'] as const) {
  test(`the overview is readable in ${scheme} mode (3.1)`, async ({ browser }) => {
    const ctx = await browser.newContext({ ...PHONE, colorScheme: scheme });
    const page = await ctx.newPage();
    const { onboard } = await import('./helpers');
    await onboard(page, 'Alex');
    await createTable(page, `Overview ${scheme} ${Date.now() % 100000}`, { deck: 'builtin-standard-52' });
    await draw(page, 'Standard 52', 3);
    await page.getByRole('button', { name: '+ Counter' }).click();
    await page.getByLabel('New counter').fill('Score');
    await page.getByRole('button', { name: 'Add', exact: true }).click();
    await page.getByTestId('overview-btn').click();
    await expect(page.getByTestId('overview')).toBeVisible();
    const issues = await lowContrast(page);
    expect(issues, issues.map((i) => `${i.kind} ${i.element} "${i.text}" ${i.ratio} < ${i.required}`).join('\n')).toEqual([]);
    await ctx.close();
  });
}

test('every zone is drawn in the overview with the layout and width it has on the table (3.1)', async ({ browser }) => {
  const { ctx, page } = await newPlayer(browser, 'Alex', PHONE);
  await createTable(page, `Overview layouts ${Date.now() % 100000}`, { deck: 'builtin-standard-52' });
  await page.getByRole('button', { name: 'Table settings' }).click();
  for (const [name, layout] of [['Col', 'column'], ['Loose', 'free']] as const) {
    await page.getByLabel('New zone name').fill(name);
    await page.getByLabel('New zone layout').selectOption(layout);
    await page.getByRole('button', { name: 'Add', exact: true }).click();
  }
  await page.keyboard.press('Escape');
  await draw(page, 'Standard 52', 3);
  const shape = (scope: Locator, zone: string) =>
    scope.locator(`section.zone[aria-label="${zone}"]`).first().evaluate((el) => el.className.split(/\s+/).filter((c) => /^zone-(pile|spread|column|free)$|^w-/.test(c)).sort().join(' '));
  const board = page.locator('.board');
  const names = ['Standard 52', 'Discard', 'Table', 'Col', 'Loose'];
  const onBoard: Record<string, string> = {};
  for (const n of names) onBoard[n] = await shape(board, n);
  await page.getByTestId('overview-btn').click();
  const ov = page.getByTestId('overview');
  await expect(ov).toBeVisible();
  for (const n of names) expect(await shape(ov, n), n).toBe(onBoard[n]);
  expect(onBoard.Col).toContain('zone-column');
  expect(onBoard.Loose).toContain('zone-free');
  expect(onBoard.Table).toContain('zone-spread');
  expect(onBoard.Discard).toContain('zone-pile');
  await ctx.close();
});

test('the overview header stays above cards that scroll under it, and a card info sheet opens above the overview (3.1)', async ({ browser }) => {
  test.setTimeout(90_000);
  // a short screen, so the overview's content scrolls under its header
  const { ctx, page } = await newPlayer(browser, 'Alex', { ...PHONE, viewport: { width: 375, height: 300 } });
  await createTable(page, `Overview layers ${Date.now() % 100000}`, { deck: 'builtin-standard-52' });
  await draw(page, 'Standard 52', 5);
  // a spread of cards on the Table, so cards sit in the overview's scrolling content
  for (let i = 0; i < 4; i++) {
    await selectHandCard(page, 0);
    await page.getByRole('button', { name: 'Actions…' }).click();
    await page.getByRole('button', { name: 'Move to…' }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Table', exact: true }).click();
    await expect(page.getByTestId('row-Table').locator('[data-h]')).toHaveCount(i + 1);
  }
  await page.getByTestId('overview-btn').click();
  const ov = page.getByTestId('overview');
  await expect(ov).toBeVisible();
  const row = ov.getByTestId('ov-row-Table');
  await expect(row.locator('[data-h]')).toHaveCount(4);

  // scroll so the Table's cards pass under the sticky header, then ask what is on top at the title and the close button
  await ov.evaluate((el) => {
    const r = (el.querySelector('[data-testid="ov-row-Table"] [data-h]') as HTMLElement).getBoundingClientRect();
    const head = (el.querySelector('.ov-top') as HTMLElement).getBoundingClientRect();
    el.scrollTop += r.top - head.top - 12; // the cards now start 12 px into the header
  });
  await page.waitForTimeout(100);
  const onTop = await ov.evaluate((el) => {
    const head = el.querySelector('.ov-top') as HTMLElement;
    const hb = head.getBoundingClientRect();
    const cards = [...el.querySelectorAll('[data-testid="ov-row-Table"] [data-h]')].map((c) => c.getBoundingClientRect());
    const y = hb.top + hb.height / 2;
    // along the header's middle: wherever a card lies under it, the header must be what is on top
    let covered = 0;
    let wrong = 0;
    for (let x = hb.left + 4; x < hb.right - 4; x += 4) {
      if (!cards.some((c) => x >= c.left && x <= c.right && y >= c.top && y <= c.bottom)) continue;
      covered += 1;
      if (!document.elementFromPoint(x, y)?.closest('.ov-top')) wrong += 1;
    }
    return { covered, wrong };
  });
  expect(onTop.covered, 'the test must put cards under the header').toBeGreaterThan(5);
  expect(onTop.wrong).toBe(0);

  // tapping a card opens its info above the overview
  await ov.evaluate((el) => {
    const r = (el.querySelector('[data-testid="ov-row-Table"] [data-h]') as HTMLElement).getBoundingClientRect();
    el.scrollTop += r.top - 110; // the first card well below the header, on screen
  });
  await page.waitForTimeout(100);
  const c0 = (await row.locator('[data-h]').first().boundingBox())!;
  await page.touchscreen.tap(c0.x + 8, c0.y + c0.height / 2);
  const sheet = page.locator('.overlay .sheet').first();
  await expect(sheet).toBeVisible();
  const sb = (await sheet.boundingBox())!;
  const topEl = await page.evaluate(({ x, y }) => !!document.elementFromPoint(x, y)?.closest('.sheet, .overlay'), { x: sb.x + sb.width / 2, y: sb.y + sb.height / 2 });
  expect(topEl).toBe(true);
  await ctx.close();
});
