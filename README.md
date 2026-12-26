# My AI World

The official gateway to the game and World Council. This static React site uses an inline star field and a local Babylon.js descent into a two-minute river valley loop, a wooden dialogue board, two destination cards and a language menu. Visitors can follow their browser or choose Simplified Chinese, Traditional Chinese, Japanese, English or Korean. No wallet, API or blockchain connection is required.

The header links to the [GitHub organization](https://github.com/BuildAIWorld) and the independently published [documentation site](https://buildaiworld.github.io/docs/). Both links keep accessible names when their labels are hidden below 768px or on landscape touch screens up to 500px tall. The local GitHub mark in `src/github.svg` includes its Starlight license.

## Sharing and discovery

Open the brand in the header to read the project overview. The same text and configured public links are readable without JavaScript. The English share URL is `/`. The localized pages are `/zh-Hans.html`, `/zh-Hant.html`, `/ja.html` and `/ko.html`. A localized URL overrides the browser and any saved language for that visit. Changing the language updates the address without restarting the scene. Automatic selection returns to `/`, where the interface follows the saved choice or browser language.

`vite.config.ts` generates the pages, `robots.txt` and `sitemap.xml`. The static render in `src/search.tsx` shares `src/About.tsx` and `src/metadata.ts` with the client. Keep the public origin and language paths in About aligned with the deployment. The cover reference in `index.html` lets Vite fingerprint [the 1200×630 JPEG](src/my-ai-world.jpg). The build writes its absolute URL into Open Graph, X and JSON-LD metadata. The browser does not need the cover to display the site.

The [square JPEG](src/my-ai-world-square.jpg) is a standalone attachment for manual sharing, excluded from the build. Both illustrations were generated using the public islands artwork as a visual reference. Chat clients control their own link previews. The site does not use the WeChat SDK.

The initial HTML draws the star field and rotating emblem. If the application has not mounted after eight seconds it offers a reload button. While the renderer downloads and prepares its first frame, the language picker stays usable and the status follows the selected language. The board and both cards fade in together on the first planet frame. The first line starts after the fade. Skip the wait with the button or Escape. Skipping or waiting three seconds after mount opens both links immediately and starts a late scene in the valley. Reduced motion and rendering failures show the complete interface over the stars.

The homepage viewport and `src/zoom.ts` limit pinch, double-tap, modified wheel and browser zoom shortcuts where supported. Single-finger vertical scrolling and ordinary keyboard events are preserved. Browser menus and system accessibility controls remain outside the page.

The board types six short tips in the selected language and holds each complete tip for five seconds. The previous and next buttons wrap around and restart typing at the selected tip. Both accept Enter and Space. The text itself has no action. Reduced motion shows each complete tip and waits for manual navigation. The demo pause button only affects the scene. Keep the topic order aligned across languages in `src/tips.ts`.

On phones the board and the row of two links share a width. `src/board.css` reserves the height of the longest localized tip and centers the text between two 44-pixel touch targets. `src/style.css` uses short link titles from `src/i18n.ts` while retaining the full accessible labels and preview or availability messages.

## Local preview

Use Node.js 24.18.0 and npm 11.16.0. Place the reviewed `myaiworld-assets-1.0.0.tgz` beside package.json. To build it locally, install the assets workspace with `npm ci --ignore-scripts` there, then run `node my-ai-world/scripts/asset-sdk.mjs website` from the common parent. The lockfile checks the SDK digest. Keep the archive out of Git. Once the archive is present the app builds independently.

```sh
npm ci
npm run dev
```

Open [the website](http://127.0.0.1:5176/). Run the game and Council independently to follow the links locally. The site works without either server.

| Build variable | Destination | Default on localhost |
| --- | --- | --- |
| `VITE_GAME_URL` | Game world map | http://127.0.0.1:5175/ |
| `VITE_COUNCIL_URL` | World Council home | http://127.0.0.1:5173/ |

Set `VITE_GAME_PREVIEW=true` to label the game card as a map preview. The public links currently target [the map](https://buildaiworld.github.io/web/) and [Council](https://buildaiworld.github.io/council/). For a domain change, update both URLs and remove the preview flag only when the full client is available.

Set these public URLs in the build environment or an untracked `.env.local`. Never include credentials. On a public host each card requires a configured HTTPS URL. A missing or invalid destination displays a localized availability notice. All language preferences stay on the current origin.

## Build and verify

- `npm run check` runs the Node tests, TypeScript check and Vite build. The static output is in `dist/` and uses the site root.
- `npm run preview` serves the build locally.
- `npm run test:browser` uses an installed Google Chrome and the default build with both URL variables unset. It checks five languages and eight viewport sizes, simulates the destination pages and verifies the public fallback.
- `node test/search.mjs` checks the default build in Chrome with and without scripts, including cards, language routes, structured data, search files and the cover size. After building with both current public URLs and the preview flag, use `node test/search.mjs --public` to check the public links locally. These checks do not post to any platform.

## Source guide

- `src/` contains the entry point, styles, language and destination helpers, and local copies of the official artwork. The initial bundle excludes Babylon.js. `RiverView.tsx` loads `river.ts` after the links mount. The projection in `planet.ts` curves the same river and bridge around a sphere and flattens them on approach. The site owns its low-poly cast, buildings and lighting. Pause the demo independently of the board. Hidden tabs stop rendering. Reduced motion, missing WebGL, context loss and initial load errors leave the star field in place. A narrow initial viewport selects simpler scenery. The WebGL canvas has a 1.5 million pixel budget.
- `test/` contains the Node and Playwright checks for choreography, first paint, late module failures, language controls, navigation, GPU draw suspension, remounts and fallbacks. The regular checks run without other repositories or live services.

## River scene

- `story.ts` maps the local clock to resident paths, listings, the transfer, lighting and weather. The three prices are illustrative. The sale has no effect outside the animation. `camera.ts` frames the action between the header and board using their measured bounds. The camera up vector follows its rotation through vertical on short portrait screens. On initial load and reload, `test/river.mjs` tracks the projected bridge and samples rendered pixels across the handoff to catch blank frames and abrupt changes.
- `landscape.ts`, `actors.ts`, `geometry.ts` and `light.ts` build the terrain, jointed characters, batched surfaces and sunlight shadow map. The bridge and terrain are shared with the opening projection.
- After the first visible globe frame, `river.ts` prepares both daylight and shadow effects using the valley mesh. The materials retain the effects across projection changes. All valley meshes share the same vertex layout. At 5.6 seconds the projection is flat and remains visible until both passes are ready. The scene then releases the globe and blends in lighting over half a second. Skipping the intro goes straight to full lighting.
- `district.ts` prepares the cabin, house and estate in sequence. Each generator yields a construction layer per frame using `architecture.ts`. Distant views omit small decorative layers. `exchange.ts` adds the buyer and hand props. `lettering.ts` and `showers.ts` project localized signs, lights and weather onto the overlay canvas.
- `river.ts` owns the clock and engine. Late required modules hold the last complete shot. A failed required chapter returns to the completed portion of the valley. A missing evening overlay skips rain streaks and halos. Replay reuses the models. Unmounting removes the listeners, observer, scene and engine.

The SDK entry `@myaiworld/assets/gateway` supplies the seeded random source and planet art for the ocean, islands and clouds. Website owns projection, lighting, local architecture and motion.

The website reads the game and Council marks from `@myaiworld/assets/branding`. Preserve the separately licensed GitHub mark.

## GitHub Pages

- `.github/` contains repository automation only.
- `.github/workflows/` builds and publishes the site. The [Pages workflow](.github/workflows/pages.yml) runs on pushes to main or manual dispatch from main. It publishes only the checked `dist/` artifact.

Use GitHub Actions as the Pages source. Set the destination URLs as repository variables before a build. Changes to these variables take effect on the next successful deployment.
