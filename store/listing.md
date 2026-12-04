# Chrome Web Store listing

Text and images for the Chrome Web Store developer dashboard. The **Privacy practices** tab is in [`privacy-practices.md`](privacy-practices.md).

## Package

Upload `playlistpro-vX.Y.Z.zip` from the [GitHub release](https://github.com/mort3za/playlistpro-youtube/releases/latest). When verified CRX uploads are on for the item (Package tab, public key), upload `playlistpro-vX.Y.Z.crx` instead.

## Store listing

### Product details

**Title** and **Summary** come from the package: `name` in `manifest.config.ts` and `extDescription` in `public/_locales/en/messages.json`.

- Title: `PlaylistPro for YouTube`
- Summary: `A better YouTube playlist: search, sort by date or length, mark videos as watched, hide watched, and continue where you stopped.`

### Description

Copy all of [`description.md`](description.md). The store shows plain text (no Markdown), and it keeps the line breaks.

### Category

Productivity > Tools

### Language

English

## Graphic assets

| Field              | File                         | Size     |
| ------------------ | ---------------------------- | -------- |
| Store icon         | `icon-128.png`               | 128×128  |
| Screenshot 1       | `screenshot-1.png`           | 1280×800 |
| Screenshot 2       | `screenshot-2.png`           | 1280×800 |
| Screenshot 3       | `screenshot-3.png`           | 1280×800 |
| Screenshot 4       | `screenshot-4.png`           | 1280×800 |
| Screenshot 5       | `screenshot-5.png`           | 1280×800 |
| Small promo tile   | `promo-small-440x280.png`    | 440×280  |
| Marquee promo tile | `promo-marquee-1400x560.png` | 1400×560 |

The store icon has 96×96 art and 16 px of transparent space on each side, as the image guidelines ask. Screenshots and promo tiles are 24-bit PNG (no alpha).

To make new screenshots and promo tiles, see [`screenshots.md`](screenshots.md).

Screenshots, in upload order:

1. The PlaylistPro list on a YouTube watch page.
2. Sort: newest first.
3. Watched marks, and the mark button on row hover.
4. Toolbar popup with saved playlists and progress.
5. Settings page.

Global promo video: none.

## Additional fields

| Field          | Value                                                 |
| -------------- | ----------------------------------------------------- |
| Official URL   | None                                                  |
| Homepage URL   | https://github.com/mort3za/playlistpro-youtube        |
| Support URL    | https://github.com/mort3za/playlistpro-youtube/issues |
| Mature content | Off                                                   |

## Distribution

| Field      | Value  |
| ---------- | ------ |
| Payments   | Free   |
| Visibility | Public |
| Regions    | All    |
