/** Orders of the list. `playlist`: the order of the playlist on YouTube. */
export const SORTS = ['playlist', 'oldest', 'newest', 'longest', 'shortest'] as const
export type Sort = (typeof SORTS)[number]

export interface Settings {
  /** Show our list in place of the YouTube playlist. */
  enabled: boolean
  /** At the end of a video, play the next video of our list (with its sort and filter). The
   * player's next button and Shift+N / Shift+P follow our list too. */
  followOrder: boolean
  /** Mark a video as watched when it plays past `watchedPercent`. */
  autoWatched: boolean
  watchedPercent: number
  /** Hide watched videos in the list. The playing video always shows. */
  hideWatched: boolean
  /** Sort of a playlist that has no sort of its own yet. */
  defaultSort: Sort
  showThumbnails: boolean
  /** "Continue" in the popup starts the last video at the time where it stopped. */
  resumeTime: boolean
}

export const DEFAULT_SETTINGS: Settings = {
  enabled: true,
  followOrder: true,
  autoWatched: true,
  watchedPercent: 90,
  hideWatched: false,
  defaultSort: 'playlist',
  showThumbnails: true,
  resumeTime: true,
}

/** One video of a playlist. */
export interface PlaylistItem {
  videoId: string
  /** Position in the playlist on YouTube, from 1. */
  index: number
  title: string
  channel: string
  /** View count as YouTube shows it: "221K". '': not known. */
  views: string
  /** Length in seconds. null: not known (live, upcoming, private). */
  seconds: number | null
  /** Approximate upload time (ms), from "3 years ago". null: not known. */
  published: number | null
  /** false: private or deleted video. */
  playable: boolean
}

/** A playlist that the user saved, for the popup. */
export interface SavedPlaylist {
  id: string
  title: string
  channel: string
  /** Video ids in playlist order, to count the watched videos. Updated when the list opens. */
  videoIds: string[]
  savedAt: number
}

/** The last video played in a playlist. */
export interface Progress {
  videoId: string
  index: number
  title: string
  /** Playback time in seconds. */
  time: number
  at: number
}

/** The list options that the user picked for one playlist. */
export interface PlaylistView {
  sort: Sort
}

/** Video id → time it was marked as watched. */
export type Watched = Record<string, number>
