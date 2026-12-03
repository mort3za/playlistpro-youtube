# Privacy policy

Last change: 2026-12-03

PlaylistPro is a free, open source Chrome extension that makes the YouTube playlist on the watch page better. This page tells you which data the extension uses, where it goes, and how to remove it.

## Summary

- PlaylistPro has **no server**. The developer does not get, see or keep your data.
- PlaylistPro has **no analytics, no tracking, no ads and no cookies of its own**.
- Your data stays **in your browser**. The extension talks only to YouTube.
- PlaylistPro does **not sell** your data, and does not use it for a purpose other than the features on this page. The use of data follows the [Chrome Web Store User Data Policy](https://developer.chrome.com/docs/webstore/program-policies/user-data-faq), including the Limited Use requirements.

## Data in your browser

PlaylistPro keeps this data in the extension storage of Chrome (`chrome.storage.local`), on your computer only:

| Data                                                     | Kept for                |
| -------------------------------------------------------- | ----------------------- |
| Settings                                                 | Until you change them   |
| IDs of the videos that you marked as watched, and when   | Until you clear them    |
| Saved playlists: ID, title, channel, video IDs           | Until you remove them   |
| The last video and time of each playlist that you played | The last 1000 playlists |
| The sort that you picked for each playlist               | The last 1000 playlists |

When you remove the extension, Chrome deletes all of this data.

In Settings > Data you can download a backup file and restore it. PlaylistPro does not send the file anywhere.

## Requests to YouTube

On a YouTube watch page with a playlist, PlaylistPro asks YouTube for the list of all videos of the playlist, the same request that the YouTube playlist page makes. The request goes from the YouTube page itself, with your YouTube login when you are logged in, so that private playlists (for example Watch later) work. The thumbnails come from YouTube (`i.ytimg.com`).

PlaylistPro sends nothing else to YouTube or to anyone else.

## Permissions

- `storage`: to keep the data above.
- Access to `www.youtube.com`: to show the list on YouTube watch pages, and to open a saved playlist in the YouTube tab.

## Contact

Questions or problems: open an issue at https://github.com/mort3za/playlistpro-youtube/issues.
