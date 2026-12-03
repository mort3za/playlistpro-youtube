import { defineManifest } from '@crxjs/vite-plugin'
import pkg from './package.json' with { type: 'json' }

export default defineManifest(({ command, mode }) => {
  // `bun run dev` and `bun run build:dev` get the blue icon, to tell them apart from the store build.
  const icons = command === 'serve' || mode === 'development' ? 'icons/dev' : 'icons'

  return {
    manifest_version: 3,
    // The name is the brand and stays the same in all languages. The description is in
    // public/_locales/<language>/messages.json.
    name: 'PlaylistPro for YouTube',
    description: '__MSG_extDescription__',
    default_locale: 'en',
    version: pkg.version,
    // PNGs are made from public/icons/icon.svg (blue dev icon: public/icons/dev/icon.svg),
    // see scripts/icons.sh.
    icons: {
      16: `${icons}/icon-16.png`,
      32: `${icons}/icon-32.png`,
      48: `${icons}/icon-48.png`,
      128: `${icons}/icon-128.png`,
    },
    // A click on the toolbar button opens the popup: on/off switch, saved playlists, app links.
    action: {
      default_title: 'PlaylistPro',
      default_popup: 'src/popup/index.html',
      default_icon: {
        16: `${icons}/icon-16.png`,
        32: `${icons}/icon-32.png`,
      },
    },
    permissions: ['storage'],
    // The popup reads the URL of the active YouTube tab, to open a playlist in it.
    host_permissions: ['https://www.youtube.com/*'],
    content_scripts: [
      {
        matches: ['https://www.youtube.com/*'],
        js: ['src/content/youtube.ts'],
      },
      {
        // Runs in the page itself, to use the YouTube data and navigation that isolated
        // scripts cannot see.
        matches: ['https://www.youtube.com/*'],
        js: ['src/content/youtube-main.ts'],
        world: 'MAIN',
        run_at: 'document_start',
      },
    ],
  }
})
