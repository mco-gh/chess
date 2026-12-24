// Shared helpers for playing Chess. Changes to this file need the user's approval (see .claude/hooks).
const { expect, button, gameCode, joinWith } = require('./players');

/** A square, whatever is on it: buttons are named like "e2, white pawn" or just "e4". */
const square = (page, name) => button(page, new RegExp(`^${name}(,|$)`));
/** Check a square: expectSquare(page, 'e4', 'white pawn'), or without a piece for an empty one. */
const expectSquare = (page, name, piece) => expect(square(page, name)).toHaveAccessibleName(piece ? `${name}, ${piece}` : name);
const status = (page, text) => expect(page.getByText(text).filter({ visible: true }).first()).toBeVisible();

/** Tap a piece, then where it goes: move(page, 'e2 e4'). */
async function move(page, fromTo) {
  const [from, to] = fromTo.split(' ');
  await square(page, from).click();
  await square(page, to).click();
}

/** Play moves in turn, white first, waiting for each to show on the other board. */
async function playMoves(white, black, ...moves) {
  for (const [i, fromTo] of moves.entries()) {
    const [player, other] = i % 2 ? [black, white] : [white, black];
    await move(player, fromTo);
    await expectSquare(other, fromTo.split(' ')[0]); // the piece has left its square there too
  }
}

/** Two friends start a game. The host plays white; `setUp` can change the lobby first. */
async function startWithFriend(newPlayer, { setUp = async () => {}, prepare } = {}) {
  const host = await newPlayer('/', prepare);
  await setUp(host);
  await button(host, 'Start a game').click();
  const code = await gameCode(host);
  const guest = await newPlayer('/', prepare);
  await joinWith(guest, code);
  for (const page of [host, guest]) await expect(page.getByText('Connected', { exact: true })).toBeVisible();
  return { host, guest, code };
}

module.exports = { square, expectSquare, status, move, playMoves, startWithFriend };
