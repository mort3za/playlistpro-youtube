# Update the store images

How to make new screenshots and promo tiles for the Chrome Web Store (`store/*.png`).

1. Take raw screenshots of the extension in a headless browser (`store/tools/shots/`).
2. Put each raw screenshot in a frame with a heading (`store/tools/compose.html`), then take a screenshot of that page (`store/tools/out/`).

Git ignores `shots/` and `out/`.

## 1. Start the browser

Follow "Testing the extension in a browser" in `AGENTS.md`: `bun run build`, then start Chrome for Testing headless with the extension and CDP port 9333. Add `--lang=en-US`. Find the extension ID on `chrome://extensions-internals`.

```sh
B="agent-browser --cdp 9333"; T=$PWD/store/tools; E=<extension id>
$B set viewport 1280 790 2   # 2560×1580 px raw screenshots
```

## 2. Demo data

The playlists are from the NASA channel. Open the popup page and write the demo data into storage: watched videos, three saved playlists ("We Asked a NASA Expert", "James Webb Space Telescope", "Artemis II Mission Coverage") and the last video of each. Get the video IDs from the playlist pages (`https://www.youtube.com/playlist?list=<id>`), then call `chrome.storage.local.set({ watched, playlists, progress })` (types in `src/shared/types.ts`).

## 3. YouTube screenshots

1. Open `https://www.youtube.com/watch?v=UPOQD6Pz79k&list=PL2aBZuCeDwlQiDSAaW1y0mOU8FC2f8v3g`. If the cookie dialog shows, click "Reject all" and open the video again.
2. A headless browser often gets "Sign in to confirm you're not a bot" in the player, or a Google "sorry" page. For the player, `clean.js` shows the video thumbnail in its place and hides the recommended videos. For the "sorry" page: wait, or use another network.

```sh
$B eval "$(cat $T/clean.js)"
$B eval "$(cat $T/scroll-list.js)"; $B screenshot $T/shots/yt-list.png
# Sort: set the <select> in the playlistpro-root shadow root to "newest", scroll the list to the top
$B screenshot $T/shots/yt-sort.png
# Back to "playlist", scroll row 13 to the top, hover row 14 (an unwatched video)
$B screenshot $T/shots/yt-watched.png
```

## 4. Popup and settings

```sh
$B set viewport 340 413 2; $B open "chrome-extension://$E/src/popup/index.html"; $B screenshot $T/shots/popup.png
$B set viewport 1280 790 2; $B open "chrome-extension://$E/src/app/index.html#/settings"; $B screenshot $T/shots/settings.png
```

Set the popup height to the height of its content.

## 5. Make the frames

```sh
shoot() { $B set viewport $2 $3 1 >/dev/null; $B open about:blank >/dev/null; $B open "file://$T/compose.html#$1" >/dev/null; sleep 3; $B screenshot $4 >/dev/null; }
for n in 1 2 3 4 5; do shoot $n 1280 800 $T/out/screenshot-$n.png; done
shoot small 440 280 $T/out/promo-small-440x280.png
shoot marquee 1400 560 $T/out/promo-marquee-1400x560.png
cp $T/out/*.png store/
```

Look at each image. `file store/*.png` must say `8-bit/color RGB` for the screenshots and tiles. Kill the Chrome process when you are done.

## Store icon

`store/icon-128.png` is `public/icons/icon.svg` at 96×96 with 16 px of transparent space on each side:

```sh
"$CHROME" --headless --disable-gpu --hide-scrollbars --default-background-color=00000000 \
  --window-size=512,512 --screenshot=/tmp/icon512.png "file://$PWD/public/icons/icon.svg"
magick /tmp/icon512.png -resize 96x96 -background none -gravity center -extent 128x128 PNG32:store/icon-128.png
```
