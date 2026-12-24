const { test, expect, button, gameCode } = require('./players');
const { square, expectSquare, status, move, playMoves, startWithFriend } = require('./helpers');

test('two friends join by code and see each other\'s moves', async ({ newPlayer }) => {
  const { host, guest } = await startWithFriend(newPlayer);
  await status(host, 'You play white. Your move.');
  await status(guest, 'You play black. White moves first.');

  await playMoves(host, guest, 'e2 e4', 'd7 d5', 'e4 d5');
  await expectSquare(guest, 'd5', 'white pawn');
  await expect(host.getByLabel('Captured: pawn')).toBeVisible();
  await expect(guest.getByRole('list', { name: 'Moves so far' })).toContainText('exd5');
  await status(guest, 'Your move.');
});

test('only legal moves are played, and pieces can be dragged', async ({ newPlayer }) => {
  const { host, guest } = await startWithFriend(newPlayer);
  await move(host, 'e2 e5');
  await expectSquare(host, 'e2', 'white pawn'); // too far: it stays put
  await square(host, 'g1').dragTo(square(host, 'f3'));
  await expectSquare(guest, 'f3', 'white knight');
});

test('a friend can join with the copied link, but a third person can\'t', async ({ newPlayer }) => {
  const host = await newPlayer();
  await button(host, 'Start a game').click();
  await gameCode(host);
  await button(host, 'Copy link').click();
  await expect(host.getByText('Copied').first()).toBeVisible();
  const link = new URL(await host.evaluate(() => navigator.clipboard.readText()));
  const guest = await newPlayer(link.pathname + link.hash);
  await expect(guest.getByText('Connected', { exact: true })).toBeVisible();
  const stranger = await newPlayer(link.pathname + link.hash);
  await expect(stranger.getByText('That game already has two players.')).toBeVisible();
});
