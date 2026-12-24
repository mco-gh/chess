const { test, expect, button, joinWith } = require('./players');
const { expectSquare, status, playMoves, startWithFriend } = require('./helpers');

test('a player who drops out comes back to the same game', async ({ newPlayer }) => {
  const { host, guest, code } = await startWithFriend(newPlayer);
  await playMoves(host, guest, 'e2 e4', 'c7 c5', 'g1 f3');
  await guest.goto('about:blank'); // their tab goes away
  await status(host, `Away. They can rejoin with ${code}`);
  await guest.goto('/');
  await joinWith(guest, code);

  await expect(host.getByText('Connected', { exact: true })).toBeVisible();
  await expectSquare(guest, 'f3', 'white knight');
  await expectSquare(guest, 'c5', 'black pawn');
  await playMoves(guest, host, 'd7 d6', 'd2 d4');
});

test('when the host leaves, the guest is told and goes back to the start', async ({ newPlayer }) => {
  const { host, guest } = await startWithFriend(newPlayer);
  await button(host, 'Leave game').click();
  await host.getByRole('dialog', { name: 'Leave this game?' }).getByRole('button', { name: 'Leave' }).click();
  await expect(guest.getByText('Your opponent left the game.')).toBeVisible();
  await expect(button(guest, 'Start a game')).toBeVisible();
});
