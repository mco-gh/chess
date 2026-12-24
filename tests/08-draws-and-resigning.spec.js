const { test, expect, button } = require('./players');
const { status, playMoves, startWithFriend } = require('./helpers');

test('a draw needs both players', async ({ newPlayer }) => {
  const { host, guest } = await startWithFriend(newPlayer);
  await playMoves(host, guest, 'e2 e4');
  await button(host, 'Offer draw').click();
  await status(guest, 'Your opponent offers a draw.');
  await button(guest, 'Decline').click();
  await status(host, 'Your opponent declined the draw.');

  await button(guest, 'Offer draw').click();
  await button(host, 'Accept').click();
  for (const page of [host, guest]) await status(page, 'You both agreed to call it even.');
});

test('resigning gives the other player the win, after a second thought', async ({ newPlayer }) => {
  const { host, guest } = await startWithFriend(newPlayer);
  await playMoves(host, guest, 'e2 e4');
  const sure = guest.getByRole('dialog', { name: 'Resign this game?' });
  await button(guest, 'Resign').click();
  await sure.getByRole('button', { name: 'Keep playing' }).click();
  await expect(sure).toBeHidden();
  await playMoves(guest, host, 'e7 e5');

  await button(guest, 'Resign').click();
  await sure.getByRole('button', { name: 'Resign' }).click();
  await status(guest, 'You resigned');
  await status(host, 'Your opponent resigned.');
});
