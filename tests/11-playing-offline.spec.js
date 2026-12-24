const { test, expect } = require('@playwright/test');
const { button } = require('./players');
const { status, move } = require('./helpers');

test.use({ serviceWorkers: 'allow' });

test('after one visit the computer can be played without a network', async ({ page, context }) => {
  await page.goto('/');
  await page.evaluate(() => navigator.serviceWorker.ready); // the offline copy is saved
  await context.setOffline(true);
  await page.reload();
  await button(page, 'Play the computer').click();
  await move(page, 'e2 e4');
  await status(page, /^(Check! )?Your move\.$/);
  await expect(page.getByRole('list', { name: 'Moves so far' }).getByRole('listitem')).toHaveText(/^1\.e4\S+/);
  await expect(page.getByText(/random move/).filter({ visible: true })).toHaveCount(0);
});
