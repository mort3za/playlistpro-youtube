# Chrome Web Store privacy practices

Text for the **Privacy practices** tab of the Chrome Web Store developer dashboard. It must agree with [`PRIVACY.md`](../PRIVACY.md).

## Single purpose

```text
PlaylistPro improves the playlist on YouTube watch pages. It replaces the YouTube playlist panel with a list that the user can search, sort by date or length, and filter, with watched marks, play in the user's order, and saved playlists to continue later.
```

## Permission justification

### storage

```text
Keeps the user's settings, the videos the user marked as watched, the saved playlists, the last video of each playlist and the sort of each playlist. The data is in chrome.storage.local on the user's computer only. Nothing is sent to a server.
```

### Host permission (https://www.youtube.com/*)

```text
The content scripts show the PlaylistPro list on YouTube watch pages and hide the YouTube playlist panel. A script in the page loads all videos of the open playlist with the same request that the YouTube playlist page makes, opens a video in the same tab without a reload, and reads the playback time to mark videos as watched. The toolbar popup reads the URL of the active YouTube tab, to open a saved playlist in it. The extension runs on no other site.
```

## Remote code

**No, I am not using remote code.**

All JavaScript is in the extension package. The extension does not load or run code from the network.

## Data usage

The extension has no server. Data stays in the browser, or goes only to YouTube. The Chrome Web Store asks for a disclosure even when data is only kept or used on the user's device, so these boxes are checked:

| Category                   | Check | Why                                                                                                                                                                                              |
| -------------------------- | ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Web history                | Yes   | IDs of the videos the user watched (and when), and the last video and time of each playlist, are kept in `chrome.storage.local`.                                                                 |
| Website content            | Yes   | Playlist titles, channel names and video titles from YouTube are kept for the saved playlists and the popup.                                                                                     |
| Authentication information | Yes   | To load a private playlist (for example Watch later), the page script reads the YouTube login cookie and makes the signed header that YouTube needs. It is sent only to YouTube, and never kept. |
| All other categories       | No    | No personal details, health, financial, communications, location or user activity data.                                                                                                          |

Certifications (check all three):

- I do not sell or transfer user data to third parties, outside of the approved use cases.
- I do not use or transfer user data for purposes that are unrelated to my item's single purpose.
- I do not use or transfer user data to determine creditworthiness or for lending purposes.

## Privacy policy URL

```text
https://github.com/mort3za/playlistpro-youtube/blob/main/PRIVACY.md
```
