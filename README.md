# Bouncy Ball Adventure

[Play Bouncy Ball Adventure](https://bouncy.trevorblackman.dev/)

[![An orange robot ball racing above the clouds](public/title.webp)](https://bouncy.trevorblackman.dev/)

A single-player 3D rolling game for touch screens and desktop browsers. Start in Sky Islands and finish each course to unlock the next. Stars and rescues are optional. Each has 24 stars and five animal rescues. The ball moves forward on its own. There are no lives or time limits.

## Play

- Drag sideways, use the left and right arrow keys, or use A and D to steer.
- Tap, click, or press Space to jump. Escape or P pauses the game.
- Break orange blocks, hit pink springs, and roll through paint.
- Aim for the green arrows for a 2.4× speed burst. The effect lasts 2.4 seconds including a short slowdown.
- Roll through a question-mark box for a six-second transformation. Magnet Kitty pulls in stars, Mega Smash breaks entire rows of blocks, Tiny Bounce jumps higher, and Dragon Glide flaps down slowly. Each world has one of each. The colored bar shows time remaining.
- Steer back before landing if you jump past the edge. Falling automatically restarts that course and clears the current run. Your saved best scores stay intact.
- Play starts the first unfinished course or returns to Sky Islands once all twelve are complete. Worlds lets you replay any unlocked course and see your best scores. Falling or replaying never removes an unlock. Existing scores from out-of-order runs count once you finish the preceding courses. Sound and progress are local to the current browser profile and origin.

## Local installation

Use Node 24 and a browser with WebGL 2. From the project directory, run `npm ci`, `npm run build`, then `npm start`. Open [the game](http://localhost:4177/). The server listens locally. Use the download icon and wait for the offline confirmation, then choose Install. Installation prompts depend on browser support.

For another device, open [the hosted game](https://bouncy.trevorblackman.dev/) while connected. On iOS, use Safari's Share menu and Add to Home Screen. Open the installed app once while connected to finish caching, then test a relaunch in airplane mode. A phone's localhost points at the phone itself.

The game caches every built file except the service worker itself, including the twelve scenery images. Clearing the site's stored data removes progress and offline access. No accounts, external asset hosts or telemetry are used.

## Development

- `npm run dev` starts Vite without installing a service worker.
- `npm run art` regenerates the optimized artwork, backgrounds and app icons from the original PNGs. Generated files are included.
- `npm test` checks the course simulations and mechanics.
- `npm run build` creates the static site and a versioned offline cache manifest.
- `npm run check -- --finish` uses installed Chrome in a disposable profile. It loads a separate preview, stops the server, blocks networking, opens a new tab, renders every world, and checks game completion and persistent progress.

## Deployment

Cloudflare Workers serves the static files in `dist/`. Deploy manually with `npm run deploy` using an authenticated Wrangler CLI for the domain. Use `npm run verify` to compare all live assets with the build, then `npm run check -- --live` to test installation and offline play in Chrome.

Course definitions and physics live in `src/course.js`. Three.js models, track geometry and camera logic live in `src/models.js`, `src/scenery.js` and `src/render.js`. Sound effects use Web Audio. The title and backdrop artwork is original generated art. The bundled Lilita One and Nunito typefaces include their OFL licenses.
