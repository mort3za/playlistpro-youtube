# AGENTS.md

Default to using Bun instead of Node.js.

- Use `bun <file>` instead of `node <file>` or `ts-node <file>`
- Use `bun test` instead of `jest` or `vitest`
- Use `bun install` instead of `npm install` or `yarn install` or `pnpm install`
- Use `bun run <script>` instead of `npm run <script>` or `yarn run <script>` or `pnpm run <script>`
- Use `bunx <package> <command>` instead of `npx <package> <command>`

## Testing

Use `bun test` to run tests. Tests sit next to the code: `src/shared/*.test.ts`.

## Frontend (Chrome extension)

This project is a Chrome extension (Manifest V3). The build uses **Vite + `@crxjs/vite-plugin`**. Bun is the package manager and script runner. Same stack and layout as `../lingomingo`.

- UI: Vue 3 (`<script setup lang="ts">`), vue-router (hash history), Tailwind CSS v4.
- Manifest: `manifest.config.ts`. Pages not in the manifest must be added to `build.rolldownOptions.input` in `vite.config.ts`.
- Entry points:
  - `src/content/youtube.ts` — content script (isolated world). Mounts our list (`youtube/PlaylistPanel.vue`) in a shadow root just before the YouTube playlist panel, and hides the YouTube panel.
  - `src/content/youtube-main.ts` — page world script. Loads the full playlist with the YouTube browse API (`ytcfg`, login cookie hash), opens videos without a reload (`yt-navigate`), and sends the playback time. Messages: `src/content/bridge.ts`.
  - `src/content/youtube/session.ts` — the state and actions of the list (items, sort, watched, next/prev, autoplay in our order, last video).
  - `src/popup/` — toolbar popup: on/off switch, saved playlists with "continue", links to the app pages.
  - `src/app/` — extension page: settings, credits, donate.
  - `src/shared/` — code used by more than one entry point: storage, settings, YouTube data parser, sort/filter logic, i18n, icons, styles.
- YouTube data changes often. `src/shared/youtube-data.ts` looks for known item objects (`lockupViewModel`, `playlistVideoRenderer`, `playlistPanelVideoRenderer`) anywhere in the JSON. When YouTube changes, update the parser and its test fixtures.
- Dates: the browse request asks for English (`hl: 'en'`), so "3 years ago" can be read. These dates are approximate.
- i18n: all UI text is in `src/shared/i18n/locales/en.ts`. Only English for now. To add a language, add `locales/<code>.ts` with the same keys.
- TypeScript is pinned to 6.0.x: `vue-tsc` and `typescript-eslint` do not support the TS 7 native compiler yet.

### UI conventions

- Icons: Lucide path data in `src/shared/icons.ts`, drawn with `SvgIcon.vue`. Do not add a different icon set.
- Row action buttons are hidden by default and show on row hover. A watched mark always shows.
- Hover style must never override the active/toggled style. Check both states together.
- Nothing may shift layout when it appears. Reserve the space.
- Brand color is Persian red (`accent`). Use the project color tokens; do not add a new hex.
- Colors follow the theme: extension pages follow the system, the list on YouTube follows the YouTube theme (`data-theme` on the host). Use `fg` (not `white`) for text, lines and tints; `white` only on the accent or other solid colors. Check both themes.
- Check every UI change in the browser before you say it is done.

## Testing the extension in a browser

Branded Chrome ignores `--load-extension`. Use Chrome for Testing.

1. Build: `bun run build`
2. Start Chrome for Testing yourself, headless, with the extension and a CDP port, then connect agent-browser with `agent-browser --cdp <port> ...`. (agent-browser's own `--extension` flag did not load the extension reliably.)

   ```sh
   "$CHROME" --headless=new --remote-debugging-port=9333 --user-data-dir=<temp>/profile \
     --no-first-run --window-size=1400,900 --user-agent="<normal Chrome UA>" \
     --load-extension="$PWD/dist" --disable-extensions-except="$PWD/dist" about:blank &
   ```

3. Logged-out YouTube in the EU shows a consent dialog: click "Reject all". Too many page loads lead to a Google captcha page: wait, or use another network.
4. The extension ID is on `chrome://extensions-internals`. App page: `chrome-extension://<id>/src/app/index.html#/settings`. Popup: `chrome-extension://<id>/src/popup/index.html`.
5. Kill the Chrome process when you are done.
