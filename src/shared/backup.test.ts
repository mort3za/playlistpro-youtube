import { expect, test } from 'bun:test'
import { makeBackup, mergeBackup, readBackup } from './backup'
import type { Data } from './storage'
import { DEFAULT_SETTINGS } from './types'

const data = (over: Partial<Data> = {}): Data => ({
  settings: { ...DEFAULT_SETTINGS },
  watched: {},
  playlists: {},
  progress: {},
  views: {},
  ...over,
})

test('readBackup takes only PlaylistPro backups', () => {
  const backup = makeBackup(data(), 1)
  expect(readBackup(JSON.parse(JSON.stringify(backup)))).toEqual(backup)
  expect(readBackup({ app: 'other', version: 1 })).toBeNull()
  expect(readBackup({ ...backup, watched: [] })).toBeNull()
  expect(readBackup(null)).toBeNull()
})

test('mergeBackup keeps the data of both', () => {
  const pl = (id: string) => ({ id, title: id, channel: '', videoIds: [], savedAt: 1 })
  const p = (videoId: string, at: number) => ({ videoId, index: 1, title: '', time: 0, at })
  const local = data({
    watched: { a: 5 },
    playlists: { L1: pl('L1') },
    progress: { L1: p('new', 20), L2: p('old', 1) },
  })
  const backup = makeBackup(
    data({
      settings: { ...DEFAULT_SETTINGS, hideWatched: true },
      watched: { a: 1, b: 2 },
      playlists: { L2: pl('L2') },
      progress: { L1: p('older', 10), L2: p('newer', 30) },
    }),
  )
  const merged = mergeBackup(local, backup)
  expect(merged.watched).toEqual({ a: 5, b: 2 })
  expect(Object.keys(merged.playlists).sort()).toEqual(['L1', 'L2'])
  expect(merged.progress.L1!.videoId).toBe('new')
  expect(merged.progress.L2!.videoId).toBe('newer')
  expect(merged.settings.hideWatched).toBe(true)
})
