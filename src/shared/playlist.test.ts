import { describe, expect, test } from 'bun:test'
import {
  findCurrent,
  formatDuration,
  parseAge,
  parseDuration,
  searchItems,
  sortItems,
  stepItem,
  watchUrl,
} from './playlist'
import type { PlaylistItem } from './types'

const DAY = 86400e3
const item = (index: number, over: Partial<PlaylistItem> = {}): PlaylistItem => ({
  videoId: `v${index}`,
  index,
  title: `Video ${index}`,
  channel: 'Channel',
  views: '',
  seconds: 60 * index,
  published: index * DAY,
  playable: true,
  ...over,
})

describe('parseAge', () => {
  test('long and short English forms', () => {
    expect(parseAge('3 years ago')).toBeCloseTo(3 * 365.25 * DAY)
    expect(parseAge('Streamed 2 weeks ago')).toBe(14 * DAY)
    expect(parseAge('1 day ago')).toBe(DAY)
    expect(parseAge('2y ago')).toBeCloseTo(2 * 365.25 * DAY)
    expect(parseAge('3mo ago')).toBeCloseTo(3 * 30.44 * DAY)
    expect(parseAge('5 minutes ago')).toBe(5 * 60e3)
    expect(parseAge('1.2M views • 4 months ago')).toBeCloseTo(4 * 30.44 * DAY)
  })
  test('no age', () => {
    expect(parseAge('304K views')).toBeNull()
    expect(parseAge('')).toBeNull()
    expect(parseAge('Premieres in 3 days')).toBeNull()
  })
})

describe('durations', () => {
  test('parse', () => {
    expect(parseDuration('10:16')).toBe(616)
    expect(parseDuration('1:19:56')).toBe(4796)
    expect(parseDuration('LIVE')).toBeNull()
    expect(parseDuration('Now playing')).toBeNull()
  })
  test('format', () => {
    expect(formatDuration(616)).toBe('10:16')
    expect(formatDuration(4796)).toBe('1:19:56')
    expect(formatDuration(5)).toBe('0:05')
  })
})

describe('sortItems', () => {
  const items = [
    item(1, { published: 2 * DAY, seconds: 30 }),
    item(2, { published: null, seconds: null }),
    item(3, { published: 1 * DAY, seconds: 90 }),
    item(4, { published: 2 * DAY, seconds: 60 }),
  ]
  const order = (sort: Parameters<typeof sortItems>[1]) =>
    sortItems(items, sort).map((i) => i.index)

  test('playlist order', () => expect(order('playlist')).toEqual([1, 2, 3, 4]))
  test('oldest: same date in playlist order, unknown last', () =>
    expect(order('oldest')).toEqual([3, 1, 4, 2]))
  test('newest: same date in reverse playlist order, unknown last', () =>
    expect(order('newest')).toEqual([4, 1, 3, 2]))
  test('longest', () => expect(order('longest')).toEqual([3, 4, 1, 2]))
  test('shortest', () => expect(order('shortest')).toEqual([1, 4, 3, 2]))
  test('playlist from new to old: same date in reverse playlist order for oldest', () => {
    // "17 years ago" for many videos: the playlist order tells their real order.
    const list = [
      item(1, { published: 3 * DAY }),
      item(2, { published: 2 * DAY }),
      item(3, { published: 1 * DAY }),
      item(4, { published: 1 * DAY }),
    ]
    expect(sortItems(list, 'oldest').map((i) => i.index)).toEqual([4, 3, 2, 1])
    expect(sortItems(list, 'newest').map((i) => i.index)).toEqual([1, 2, 3, 4])
  })
  test('does not change the input', () => {
    sortItems(items, 'newest')
    expect(items.map((i) => i.index)).toEqual([1, 2, 3, 4])
  })
})

test('searchItems: all words, any case, no accents', () => {
  const items = [
    item(1, { title: 'Café tour in Paris' }),
    item(2, { title: 'Paris at night', channel: 'Travel' }),
  ]
  expect(searchItems(items, 'paris cafe').map((i) => i.index)).toEqual([1])
  expect(searchItems(items, 'travel').map((i) => i.index)).toEqual([2])
  expect(searchItems(items, '  ').length).toBe(2)
})

test('findCurrent: the index picks the copy of a video', () => {
  const items = [item(1), item(2, { videoId: 'v1' }), item(3)]
  expect(findCurrent(items, 'v1', 2)?.index).toBe(2)
  expect(findCurrent(items, 'v1', null)?.index).toBe(1)
  expect(findCurrent(items, 'nope', null)).toBeNull()
  expect(findCurrent(items, null, 1)).toBeNull()
})

describe('stepItem', () => {
  const items = [item(1), item(2, { playable: false }), item(3), item(4), item(5)]
  test('skips videos that do not play', () => {
    expect(stepItem(items, items[0]!, 1, {}, false)?.index).toBe(3)
    expect(stepItem(items, items[2]!, -1, {}, false)?.index).toBe(1)
  })
  test('skips watched videos only when they are hidden', () => {
    const watched = { v3: 1, v4: 1 }
    expect(stepItem(items, items[0]!, 1, watched, false)?.index).toBe(3)
    expect(stepItem(items, items[0]!, 1, watched, true)?.index).toBe(5)
  })
  test('the ends of the list', () => {
    expect(stepItem(items, items[4]!, 1, {}, false)).toBeNull()
    expect(stepItem(items, items[0]!, -1, {}, false)).toBeNull()
  })
  test('no current video: the first one', () => {
    expect(stepItem(items, null, 1, {}, false)?.index).toBe(1)
    expect(stepItem(items, null, -1, {}, false)).toBeNull()
  })
  test('follows the given order', () => {
    const newest = sortItems(items, 'newest')
    expect(stepItem(newest, items[3]!, 1, {}, false)?.index).toBe(3)
  })
})

test('watchUrl', () => {
  expect(watchUrl('PL1', 'abc', 3)).toBe('https://www.youtube.com/watch?v=abc&list=PL1&index=3')
  expect(watchUrl('PL1', 'abc', 3, 75.6)).toBe(
    'https://www.youtube.com/watch?v=abc&list=PL1&index=3&t=75s',
  )
})

test('searchItems: full word first, then word start, then part of a word', () => {
  const items = [
    item(1, { title: 'Lektion 21' }),
    item(2, { title: 'Lektion 12' }),
    item(3, { title: 'Lektion 1 B' }),
    item(4, { title: 'Lektion 57 A' }),
    item(5, { title: 'Lektion 1 A' }),
  ]
  expect(searchItems(items, 'lektion 1').map((i) => i.index)).toEqual([3, 5, 2, 1])
})
