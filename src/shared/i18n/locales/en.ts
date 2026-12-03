/** Plural forms of a text, by `Intl.PluralRules` category. `other` is always needed. */
export type Plural = Partial<Record<Intl.LDMLPluralRule, string>> & { other: string }
export type Msg = string | Plural

/**
 * The interface texts in English: the source for other languages. `{name}` is a value that the
 * code puts in (see `t()`).
 */
const en = {
  // ---- shared ----
  'common.close': 'Close',
  'common.closeEsc': 'Close (Esc)',

  // ---- app sidebar ----
  'nav.settings': 'Settings',
  'nav.credits': 'Credits',
  'nav.donate': 'Donate',
  'app.menu': 'Menu',
  'app.openMenu': 'Open the menu',

  // ---- list on YouTube ----
  'panel.label': 'PlaylistPro playlist',
  'panel.untitled': 'Playlist',
  'panel.position': 'Video {at} of {n}',
  'panel.videos': { one: '{n} video', other: '{n} videos' },
  'panel.save': 'Save playlist (shows in the toolbar button)',
  'panel.unsave': 'Remove from saved playlists',
  'panel.prev': 'Previous',
  'panel.next': 'Next',
  'panel.noMore': 'No more videos in this direction',
  'panel.watchedOf': '{n} of {total} videos watched',
  'panel.watched': 'Watched',
  'panel.search': 'Search this playlist',
  'panel.clear': 'Clear the search',
  'panel.sort': 'Sort',
  'panel.hideWatched': 'Hide watched videos',
  'panel.showWatched': 'Show watched videos',
  'panel.partial': 'Only part of this playlist loaded. Sort by date does not work.',
  'panel.loading': 'Loading videos… {n}',
  'panel.noMatch': 'No video matches the search.',
  'panel.allWatched': 'You watched all videos of this playlist.',
  'panel.empty': 'This playlist has no videos.',
  'sort.playlist': 'Playlist order',
  'sort.oldest': 'Oldest first',
  'sort.newest': 'Newest first',
  'sort.longest': 'Longest first',
  'sort.shortest': 'Shortest first',
  'row.untitled': 'Video',
  'row.watched': 'Watched',
  'row.markWatched': 'Mark as watched',
  'row.markUnwatched': 'Mark as not watched',

  // ---- toolbar popup ----
  'popup.on': 'On for YouTube playlists',
  'popup.off': 'Off',
  'popup.switch': 'PlaylistPro on or off',
  'popup.turnOff': 'Turn off',
  'popup.turnOn': 'Turn on',
  'popup.recent': 'Recent playlists',
  'popup.saved': 'Saved playlists',
  'popup.seeAll': 'See all {n} playlists',
  'popup.continue': 'Continue watching',
  'popup.progress': '{done} of {n} watched',
  'popup.last': 'Last: {title}',
  'popup.remove': 'Remove from saved playlists',
  'popup.empty': 'Open a playlist on YouTube and click the bookmark button to save it here.',

  // ---- settings ----
  'settings.intro': 'Changes save automatically.',
  'settings.general': 'General',
  'settings.enabled': 'Show PlaylistPro on YouTube playlists',
  'settings.enabledHint': 'When off, YouTube shows its own playlist.',
  'settings.playback': 'Playback',
  'settings.followOrder': 'Play in the order of my list',
  'settings.followOrderHint':
    'When a video ends, the next video of the list plays, with its sort and filter. The next and previous buttons of the player and Shift+N / Shift+P follow the list too.',
  'settings.resumeTime': 'Continue where I stopped',
  'settings.resumeTimeHint':
    'A saved playlist in the toolbar button opens the last video at the time where you stopped.',
  'settings.watched': 'Watched videos',
  'settings.autoWatched': 'Mark videos as watched automatically',
  'settings.autoWatchedHint': 'A video is marked when you watch it past this point.',
  'settings.watchedPercent': 'Mark at',
  'settings.list': 'List',
  'settings.defaultSort': 'Sort of a new playlist',
  'settings.defaultSortHint': 'Each playlist keeps the sort that you pick in its list.',
  'settings.hideWatched': 'Hide watched videos',
  'settings.hideWatchedHint':
    'The video that plays now always shows. Same as the eye button in the list.',
  'settings.showThumbnails': 'Show thumbnails',
  'settings.showThumbnailsHint': 'Off: a smaller list with more videos on screen.',
  'settings.data': 'Data',
  'settings.watchedCount': { one: '{n} watched video', other: '{n} watched videos' },
  'settings.savedCount': { one: '{n} saved playlist', other: '{n} saved playlists' },
  'settings.export': 'Download backup',
  'settings.import': 'Restore backup',
  'settings.importHint':
    'The backup file has your settings, watched videos, saved playlists and last videos. A restore adds the file to the data here: nothing is lost.',
  'settings.importBad': 'This file is not a PlaylistPro backup.',
  'settings.importDone': 'Backup restored.',
  'settings.clearWatched': 'Clear watched videos',
  'settings.clearConfirm': 'Click again to clear',

  // ---- credits ----
  'credits.intro': 'PlaylistPro uses these open source projects. Thank you!',
  'credits.software': 'Software',
  'credits.license': '{license} License',
  'credits.notAffiliated': 'Trademarks',
  'credits.notAffiliatedText':
    'PlaylistPro is not affiliated with, endorsed or made by YouTube or Google. YouTube is a trademark of Google LLC.',

  // ---- donate ----
  'donate.title': 'Support PlaylistPro',
  'donate.intro':
    'PlaylistPro is free and open source, with no ads and no tracking. If it saves you time, please support its work.',
  'donate.sponsor': 'Sponsor on GitHub',
  'donate.monthly': 'Monthly or one-time, no fee',
  'donate.paysFor': 'Your support pays for',
  'donate.features': 'New features',
  'donate.youtube': 'Fixes when YouTube changes',
  'donate.bugs': 'Bug fixes',
  'donate.otherWays': 'Other ways to help',
  'donate.noMoney': 'No money? These help a lot too.',
  'donate.star': 'Star the repo',
  'donate.starHint': 'More stars, more people find it.',
  'donate.report': 'Report a bug or idea',
  'donate.reportHint': 'Tell us what to fix or add.',
  'donate.tell': 'Tell a friend',
  'donate.copied': 'Link copied!',
  'donate.copy': 'Click to copy the link.',
} satisfies Record<string, Msg>

export type Key = keyof typeof en
export type Messages = Partial<Record<Key, Msg>>
export default en as Record<Key, Msg>
