import { test, expect } from '@playwright/test';
import { newPlayer, createTable, joinTable, draw, PHONE } from './helpers';

test('with open hands Show reveals another hand at once and Hide, looking away or turning open hands off ends it (3.1)', async ({ browser }) => {
  test.setTimeout(90_000);
  const alex = await newPlayer(browser, 'Alex', PHONE);
  const sam = await newPlayer(browser, 'Sam', PHONE);
  const name = `Open show ${Date.now() % 100000}`;
  await createTable(alex.page, name, { deck: 'builtin-standard-52' });
  await joinTable(sam.page, name);
  await draw(alex.page, 'Standard 52', 4);

  // open hands off: the control asks
  await sam.page.getByTestId('seat-Alex').click();
  await sam.page.getByRole('button', { name: 'View table' }).click();
  const col = sam.page.getByTestId('viewed-col');
  await expect(col.locator('.card-row .card.back')).toHaveCount(4);
  await expect(col.getByRole('button', { name: 'Ask to see hand' })).toBeVisible();

  // the host turns open hands on: the control becomes Show, with no request
  await alex.page.getByRole('button', { name: 'Table settings' }).click();
  await alex.page.getByLabel(/Open hands: look at and take cards from hands without asking/).click();
  await expect(alex.page.getByLabel(/Open hands/)).toBeChecked();
  await alex.page.keyboard.press('Escape');
  const show = col.getByRole('button', { name: 'Show hand' });
  await expect(show).toBeVisible();
  await expect(show).toHaveText('Show');
  await show.click();
  await expect(col.locator('.card-row .card.face')).toHaveCount(4);
  await expect(col.getByRole('button', { name: 'Hide hand' })).toHaveText('Hide');
  // no prompt reached the owner, and the owner's own hand is unchanged
  await expect(alex.page.getByRole('alertdialog')).toHaveCount(0);
  await expect(alex.page.getByTestId('row-hand').locator('[data-h]')).toHaveCount(4);
  // everyone's log says Sam peeked at 4 cards in Alex's hand, naming none
  await alex.page.getByRole('button', { name: 'Log', exact: true }).click();
  await expect(alex.page.getByLabel('Table log').locator('li').filter({ hasText: "Sam peeked at 4 cards in Alex's hand" })).toHaveCount(1);
  await alex.page.getByRole('button', { name: 'Log', exact: true }).click();

  // Hide returns the backs
  await col.getByRole('button', { name: 'Hide hand' }).click();
  await expect(col.locator('.card-row .card.back')).toHaveCount(4);
  await expect(col.getByRole('button', { name: 'Show hand' })).toBeVisible();

  // a look ends when Sam goes back to his own table
  await col.getByRole('button', { name: 'Show hand' }).click();
  await expect(col.locator('.card-row .card.face')).toHaveCount(4);
  await sam.page.getByRole('button', { name: 'Mine' }).click();
  await expect(sam.page.getByTestId('viewed-col')).toHaveCount(0);
  await sam.page.getByTestId('seat-Alex').click();
  await sam.page.getByRole('button', { name: 'View table' }).click();
  await expect(sam.page.getByTestId('viewed-col').locator('.card-row .card.back')).toHaveCount(4);

  // turning open hands off while looking hides the hand and brings back the request
  await sam.page.getByTestId('viewed-col').getByRole('button', { name: 'Show hand' }).click();
  await expect(sam.page.getByTestId('viewed-col').locator('.card-row .card.face')).toHaveCount(4);
  await alex.page.getByRole('button', { name: 'Table settings' }).click();
  await alex.page.getByLabel(/Open hands/).click();
  await expect(alex.page.getByLabel(/Open hands/)).not.toBeChecked();
  await alex.page.keyboard.press('Escape');
  await expect(sam.page.getByTestId('viewed-col').locator('.card-row .card.back')).toHaveCount(4);
  await expect(sam.page.getByTestId('viewed-col').getByRole('button', { name: 'Ask to see hand' })).toBeVisible();
  await alex.ctx.close();
  await sam.ctx.close();
});
