const { test, expect, button } = require('./players');
const { expectSquare, status, move, playMoves, startWithFriend } = require('./helpers');

test('checkmate ends the game, and the rematch swaps colors', async ({ newPlayer }) => {
  const { host, guest } = await startWithFriend(newPlayer);
  await playMoves(host, guest, 'f2 f3', 'e7 e5', 'g2 g4', 'd8 h4');
  await status(guest, 'Checkmate! You win');
  await status(host, 'Your opponent wins. Fancy a rematch?');

  await button(guest, 'Play again').click();
  await status(guest, 'You play white. Your move.');
  await playMoves(guest, host, 'e2 e4', 'e7 e5');
});

test('a pawn that reaches the far side becomes the chosen piece', async ({ newPlayer }) => {
  const { host, guest } = await startWithFriend(newPlayer);
  await playMoves(host, guest, 'a2 a4', 'b7 b5', 'a4 b5', 'a7 a6', 'b5 a6', 'e7 e5', 'a6 a7', 'e5 e4');
  await move(host, 'a7 b8');
  await host.getByRole('button', { name: 'Knight', exact: true }).click();
  await expectSquare(host, 'b8', 'white knight');
  await expectSquare(guest, 'b8', 'white knight');
});
