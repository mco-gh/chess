const { test, expect } = require('./players');
const { status, playMoves, startWithFriend } = require('./helpers');

test('time runs down on your turn, and running out loses', async ({ newPlayer }) => {
  const { host, guest } = await startWithFriend(newPlayer, {
    prepare: (page) => page.clock.install(), // so the test can skip ahead
    setUp: async (page) => {
      await page.getByLabel('Time each').selectOption('3 min');
      await page.getByLabel('Added per move').selectOption('10 sec');
    },
  });
  const later = (seconds) => Promise.all([host, guest].map((page) => page.clock.fastForward(seconds * 1000)));
  const yours = (page) => page.getByLabel('Your clock');
  await later(60);
  await expect(yours(host)).toHaveText('3:00'); // the clocks wait for white's first move

  await playMoves(host, guest, 'e2 e4');
  await later(60);
  await expect(yours(guest)).toHaveText(/^(2:00|1:5\d)$/);
  await expect(yours(host)).toHaveText('3:00');
  await playMoves(guest, host, 'e7 e5');
  await expect(yours(guest)).toHaveText(/^2:(0[5-9]|10)$/); // 10 seconds back for moving

  await later(200);
  await status(host, 'Out of time');
  await status(guest, 'You win on time!');
});
