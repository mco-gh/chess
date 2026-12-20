# Chess

Peer-to-peer chess for two, played in the browser at [mco.dev/chess](https://mco.dev/chess/).

You can also play the computer. It is [Stockfish](https://stockfishchess.org/) 19, the
free, open-source engine, in the lite single-threaded WebAssembly build from
[Stockfish.js](https://github.com/nmrugg/stockfish.js) (vendored, unmodified, in
`vendor/stockfish/` with its GPL v3 license). It runs as a Web Worker in the player's
browser; `engine.js` talks to it over UCI. Strengths from 1350 to 2500 use Stockfish's own
Elo limit (`UCI_Elo`, which can't go below 1320); Beginner and Novice instead ask for its
top few moves and pick among them at random, favoring the better ones; Max is full strength.

Learning mode (a switch in the lobby, chosen by whoever starts the game) runs a second Stockfish worker, `eval.js`, that evaluates each
position for an eval bar, and adds a take-back button. It belongs to the game: the host's setting
applies to both players (sent with the start and sync messages), and against a friend each
take-back needs the other player's OK.

It is a static app with no build step: open `index.html` from any web server. The two players connect directly to each other using [PeerJS](https://peerjs.com/) (vendored in `vendor/`).

This repo is mounted in [mco-gh/mco.dev](https://github.com/mco-gh/mco.dev) as a git submodule at `static/chess`. After pushing a change here, update the submodule pointer there to publish it:

```bash
cd mco.dev
git submodule update --remote static/chess
git commit -am "Update chess"
git push
```

## Languages

The app is in English, French, Spanish and German. All the text is in `languages/`; `i18n.js` puts
it on the page. Run `node build/check-i18n.mjs` after changing any text: it finds missing or
mismatched translations.

## Install on a phone

The app is an installable web app: `manifest.webmanifest` describes it, and `sw.js`
is a network-first service worker, so it is always current when online and still
opens offline. Nothing needs bumping on release. The icons in `icons/` are rendered
from the SVG sources by `bash build/icons/render.sh` (needs Google Chrome).

## Connecting through firewalls

Two browsers usually connect directly, with help from a public STUN server. When they
can't (mobile data, strict routers, browsers that block local connections), a TURN
relay run by [Metered](https://www.metered.ca/) carries the traffic. `ice.js` fetches
its credentials from `/api/turn`, a Netlify Function in the mco.dev repo;
if that isn't available it falls back to STUN only. If no route forms within 20
seconds, the app says so instead of waiting forever.

## License

Code by Marc Cohen is licensed under the [Apache License 2.0](LICENSE). If you
redistribute it or build on it, keep the [NOTICE](NOTICE) file with your copy, as the
license requires. I'd also appreciate a credit in your README and on any website or app
you make from it, such as: *Based on [Chess](https://github.com/mco-gh/chess) by Marc Cohen.*
Third-party code and data keep their own licenses, as noted above and in `vendor/`.
