const { test, expect } = require('@playwright/test');
const { button } = require('./players');
const { status, move } = require('./helpers');

test('the language changes during a game and is remembered', async ({ page }) => {
  await page.goto('/');
  await button(page, 'Play the computer').click();
  await move(page, 'e2 e4');
  await status(page, 'Your move.');

  await button(page, 'Settings').click();
  await page.getByLabel('Language').selectOption('Français');
  await button(page, 'Terminé').click();
  await expect(button(page, 'e4, pion blanc')).toBeVisible(); // the same game
  await status(page, 'À vous de jouer.');

  await page.reload();
  await expect(button(page, 'Lancer une partie')).toBeVisible();
});
