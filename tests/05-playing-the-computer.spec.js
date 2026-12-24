const { test, expect } = require('@playwright/test');
const { button } = require('./players');
const { status, move } = require('./helpers');

test('the computer answers moves, and the level is remembered', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('radio', { name: '1350 Elo' }).check();
  await button(page, 'Play the computer').click();
  await status(page, 'You play white. Your move.');
  await move(page, 'e2 e4');
  await status(page, 'The computer is thinking…');
  await status(page, /^(Check! )?Your move\.$/);
  await expect(page.getByRole('list', { name: 'Moves so far' }).getByRole('listitem')).toHaveText(/^1\.e4\S+/); // it replied
  await expect(page.getByText(/engine|random move/i).filter({ visible: true })).toHaveCount(0); // with a real move

  await page.reload();
  await expect(page.getByRole('radio', { name: '1350 Elo' })).toBeChecked();
});

test('the computer moves first when you play black', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('radio', { name: 'Black' }).check();
  await page.getByRole('radio', { name: 'Beginner' }).check();
  await button(page, 'Play the computer').click();
  await status(page, 'Your move.');
  await expect(page.getByRole('list', { name: 'Moves so far' }).getByRole('listitem')).toHaveCount(1);
});

test('at full strength the computer punishes a blunder', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('radio', { name: 'Max' }).check();
  await button(page, 'Play the computer').click();
  await move(page, 'f2 f3');
  await expect(button(page, 'e5, black pawn')).toBeVisible(); // by far the best reply
  await move(page, 'g2 g4');
  await status(page, 'Checkmate'); // mate in one
  await status(page, 'The computer wins');
});
