# My AI World

The official gateway to the game and World Council. This static React site uses a panoramic island illustration, a wooden dialogue board, two destination cards and a language menu. Visitors can follow their browser or choose Simplified Chinese, Traditional Chinese, Japanese, English or Korean. No wallet, API or blockchain connection is required.

The board types six short tips in the selected language. Click the text or press Enter or Space to finish a line or advance to the next one. Pause stops the timer. With reduced motion enabled, each tip appears in full and waits for a manual advance. All copy lives in `src/tips.ts`. Keep the topic order aligned across languages.

## Local preview

Use Node.js 24 or later and npm.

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
- `npm run test:browser` uses an installed Google Chrome and the default build with both URL variables unset. It checks five languages and five viewport sizes, simulates the destination pages and verifies the public fallback.

## Source guide

- `src/` contains the entry point, styles, language and destination helpers, and local copies of the official artwork. The runtime renders a static background. Babylon.js is installed but excluded from the initial bundle.
- `test/` contains the Node and Playwright checks. Keep these independent of other repositories and live services.

The SVG marks originate in the game's `assets/system/static`. The panorama matches [the organization profile artwork](https://github.com/BuildAIWorld/.github/blob/main/assets/banner.jpg). Use only approved public assets. Keep generated files, private documents and local configuration out of commits.

## GitHub Pages

- `.github/` contains repository automation only.
- `.github/workflows/` builds and publishes the site. The [Pages workflow](.github/workflows/pages.yml) runs on pushes to main or manual dispatch from main. It publishes only the checked `dist/` artifact.

Use GitHub Actions as the Pages source. Set the destination URLs as repository variables before a build. Changes to these variables take effect on the next successful deployment.
