const { test, expect } = require('./players');
const { status, playMoves, startWithFriend } = require('./helpers');

test('a finished game opens in Analyze', async ({ newPlayer }) => {
  const { host, guest } = await startWithFriend(newPlayer);
  await playMoves(host, guest, 'f2 f3', 'e7 e5', 'g2 g4', 'd8 h4');
  await status(guest, 'Checkmate! You win');

  // Analyze is a separate app, so only what it is handed is checked here.
  await guest.context().route('**/analyze/**', (route) => route.fulfill({ contentType: 'text/html', body: 'Analyze' }));
  const opening = guest.waitForEvent('popup');
  await guest.getByRole('link', { name: 'Analyze', exact: true }).filter({ visible: true }).click();
  const address = new URL((await opening).url());
  expect(address.pathname).toBe('/analyze/');
  expect(address.searchParams.get('orient')).toBe('black');
  const pgn = address.searchParams.get('pgn');
  expect(pgn).toContain('1. f3 e5 2. g4 Qh4# 0-1');
  expect(pgn).toContain('[Black "You"]');
});
