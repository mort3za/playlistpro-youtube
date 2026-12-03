# PlaylistPro for YouTube

A Chrome extension (Manifest V3) that replaces the playlist panel on YouTube watch pages with a better list.
PlaylistPro is not affiliated with YouTube or Google.

## Features

- **Search** the playlist by title or channel.
- **Sort**: playlist order, oldest first, newest first, longest first, shortest first. Each playlist keeps its sort.
- **Mark as watched** on each video, by hand or automatically when you watch past a point (90% by default).
- **Hide watched** videos. The video that plays now always shows.
- **Previous / Next** buttons that follow your sort and filter. At the end of a video, the next video of your list plays. The player's next/previous buttons and Shift+N / Shift+P follow the list too.
- **Last video** of each playlist is remembered.
- **Save** a playlist (bookmark button). The toolbar button lists the saved playlists with their watched progress and a button to continue where you stopped.
- **Settings** page, and backup / restore of all data.

Dates come from the "3 years ago" text of YouTube, so the date sort is approximate. Mixes (auto-made "My Mix" lists) have no dates and only the videos that YouTube shows.

## Install from a zip (manual)

1. Download the zip file (`playlistpro-***.zip`) from the [latest release](https://github.com/mort3za/playlistpro-youtube/releases/latest).
2. Unzip it into a folder that you keep (Chrome loads the extension from this folder).
3. Open `chrome://extensions` and turn on **Developer mode** (top right).
4. Click **Load unpacked** and select the unzipped folder.

## Development

```bash
bun install
bun run dev
```

`bun run dev` writes a dev build to `dist/` and reloads on change. Keep it running. To load it in Chrome: open `chrome://extensions`, turn on **Developer mode**, click **Load unpacked** and select the `dist/` folder.

To make a release, run `bun run release patch|minor|major` on `main`. It bumps the version, writes the release notes, tags and pushes. GitHub Actions then builds the zip and a signed `playlistpro-vX.Y.Z.crx`, and makes the GitHub release. The signing key is the `CRX_KEY` repository secret.

The icons are made from `public/icons/icon.svg` (blue dev icon: `public/icons/dev/icon.svg`) with `CHROME=/path/to/chrome bash scripts/icons.sh`.

### Scripts

| Command                | What it does                                    |
| ---------------------- | ----------------------------------------------- |
| `bun run dev`          | Dev build in `dist/` with HMR (keep it running) |
| `bun run build`        | Production build in `dist/`                     |
| `bun run build:dev`    | Dev build in `dist/` (blue icon), no HMR        |
| `bun run typecheck`    | Type check with `vue-tsc`                       |
| `bun run lint`         | ESLint                                          |
| `bun run format`       | Prettier (write)                                |
| `bun run format:check` | Prettier (check only)                           |
| `bun run test`         | `bun test`                                      |
| `bun run release`      | New release (see above)                         |

## Privacy

PlaylistPro has no server, no analytics and no cookies. See [PRIVACY.md](PRIVACY.md).

## License

GPL-3.0-or-later. See [LICENSE](LICENSE). Third-party licenses: [public/THIRD_PARTY_LICENSES.txt](public/THIRD_PARTY_LICENSES.txt).
