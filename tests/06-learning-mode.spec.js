const { test, expect, button } = require('./players');
const { expectSquare, status, playMoves, startWithFriend } = require('./helpers');

const learning = { setUp: (page) => page.getByRole('switch', { name: 'Learning mode' }).check() };

test('both players see who is ahead', async ({ newPlayer }) => {
  const { host, guest } = await startWithFriend(newPlayer, learning);
  await playMoves(host, guest, 'e2 e4', 'e7 e5', 'd1 h5', 'g8 f6', 'h5 f7'); // white throws the queen away
  await status(host, 'Black is winning');
  await status(guest, 'Black is winning');
});

test('a move is taken back only if the other player agrees', async ({ newPlayer }) => {
  const { host, guest } = await startWithFriend(newPlayer, learning);
  await playMoves(host, guest, 'e2 e4');
  await button(host, 'Take back').click();
  await button(guest, 'Decline').click();
  await status(host, 'Your opponent said no to the take-back.');
  await expectSquare(host, 'e4', 'white pawn');

  await button(host, 'Take back').click();
  await button(guest, 'Allow').click();
  for (const page of [host, guest]) await expectSquare(page, 'e2', 'white pawn');
  await playMoves(host, guest, 'd2 d4', 'd7 d5');
});

test('without learning mode there is no help', async ({ newPlayer }) => {
  const { host, guest } = await startWithFriend(newPlayer);
  await playMoves(host, guest, 'e2 e4');
  await expect(button(host, 'Take back')).toBeHidden();
});
