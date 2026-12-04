import { describe, expect, test } from 'bun:test'
import { parseBrowse, parsePanel } from './youtube-data'

const NOW = Date.UTC(2026, 11, 1)
const YEAR = 365.25 * 86400e3

/** A video item of the new layout, with only the fields that we read. */
function lockup(id: string, index: number, title: string, duration: string, age: string) {
  return {
    lockupViewModel: {
      contentId: id,
      contentType: 'LOCKUP_CONTENT_TYPE_VIDEO',
      contentImage: {
        thumbnailViewModel: {
          overlays: [
            {
              thumbnailBottomOverlayViewModel: {
                badges: [
                  { thumbnailBadgeViewModel: { text: duration, animatedText: 'Now playing' } },
                ],
              },
            },
          ],
        },
      },
      metadata: {
        lockupMetadataViewModel: {
          title: { content: title },
          metadata: {
            contentMetadataViewModel: {
              metadataRows: [
                { metadataParts: [{ text: { content: 'Bro Code' } }] },
                {
                  metadataParts: [
                    { text: { content: '304K' }, accessibilityLabel: '304 thousand views' },
                    { text: { content: age && '2y ago' }, accessibilityLabel: age },
                  ],
                },
              ],
            },
          },
        },
      },
      rendererContext: {
        commandContext: {
          onTap: { innertubeCommand: { watchEndpoint: { videoId: id, index: index - 1 } } },
        },
      },
    },
  }
}

const continuation = (token: string) => ({
  continuationItemViewModel: {
    continuationCommand: {
      innertubeCommand: {
        continuationCommand: { token, request: 'CONTINUATION_REQUEST_TYPE_BROWSE' },
      },
    },
  },
})

describe('parseBrowse', () => {
  test('first page of the new layout', () => {
    const json = {
      metadata: { playlistMetadataRenderer: { title: 'Python tutorial' } },
      header: {
        pageHeaderRenderer: {
          pageTitle: 'Python tutorial',
          content: {
            pageHeaderViewModel: {
              metadata: {
                contentMetadataViewModel: {
                  metadataRows: [
                    {
                      metadataParts: [
                        {
                          avatarStack: {
                            avatarStackViewModel: { text: { content: 'by Bro Code' } },
                          },
                        },
                      ],
                    },
                  ],
                },
              },
            },
          },
        },
      },
      contents: {
        twoColumnBrowseResultsRenderer: {
          tabs: [
            {
              tabRenderer: {
                content: {
                  sectionListRenderer: {
                    contents: [
                      {
                        itemSectionRenderer: {
                          contents: [
                            lockup('a1', 1, 'Learn Python', '10:16', '2 years ago'),
                            lockup('b2', 2, '[Private video]', '', ''),
                          ],
                        },
                      },
                      continuation('NEXT'),
                    ],
                  },
                },
              },
            },
          ],
        },
      },
      // The comments panel has a token too: it must not be taken.
      panels: [
        {
          continuationItemRenderer: {
            continuationEndpoint: { continuationCommand: { token: 'COMMENTS' } },
          },
        },
      ],
    }
    const page = parseBrowse(json, 0, NOW)
    expect(page.title).toBe('Python tutorial')
    expect(page.channel).toBe('Bro Code')
    expect(page.token).toBe('NEXT')
    expect(page.items).toEqual([
      {
        videoId: 'a1',
        index: 1,
        title: 'Learn Python',
        channel: 'Bro Code',
        views: '304K',
        seconds: 616,
        published: NOW - 2 * YEAR,
        playable: true,
      },
      {
        videoId: 'b2',
        index: 2,
        title: '[Private video]',
        channel: 'Bro Code',
        views: '304K',
        seconds: null,
        published: null,
        playable: false,
      },
    ])
  })

  test('continuation page', () => {
    const json = {
      onResponseReceivedActions: [
        {
          appendContinuationItemsAction: {
            continuationItems: [lockup('c3', 101, 'Later', '1:00:00', '5 years ago')],
          },
        },
      ],
    }
    const page = parseBrowse(json, 100, NOW)
    expect(page.items.map((i) => [i.videoId, i.index, i.seconds])).toEqual([['c3', 101, 3600]])
    expect(page.token).toBeNull()
  })

  test('no channel row: the view count is not the channel', () => {
    // A playlist of one channel has only the row "221K · 17y ago".
    const item = lockup('d4', 1, 'Lektion 57 A', '10:36', '17 years ago')
    item.lockupViewModel.metadata.lockupMetadataViewModel.metadata.contentMetadataViewModel.metadataRows.shift()
    const page = parseBrowse({ contents: [item] }, 0, NOW)
    expect(page.items[0]).toMatchObject({
      channel: '',
      views: '304K',
      published: NOW - 17 * YEAR,
    })
  })

  test('old layout', () => {
    const json = {
      contents: {
        playlistVideoListRenderer: {
          contents: [
            {
              playlistVideoRenderer: {
                videoId: 'x1',
                index: { simpleText: '7' },
                title: { runs: [{ text: 'Old one' }] },
                shortBylineText: { runs: [{ text: 'Someone' }] },
                lengthSeconds: '125',
                videoInfo: {
                  runs: [{ text: '1.2M views' }, { text: ' • ' }, { text: '3 months ago' }],
                },
                isPlayable: true,
              },
            },
            {
              continuationItemRenderer: {
                continuationEndpoint: { continuationCommand: { token: 'OLD' } },
              },
            },
          ],
        },
      },
    }
    const page = parseBrowse(json, 0, NOW)
    expect(page.items[0]).toMatchObject({
      videoId: 'x1',
      index: 7,
      channel: 'Someone',
      views: '1.2M',
      seconds: 125,
    })
    expect(page.items[0]!.published).toBeCloseTo(NOW - 3 * 30.44 * 86400e3)
    expect(page.token).toBe('OLD')
  })
})

test('parsePanel', () => {
  const panel = {
    title: 'MIT 9.13 The Human Brain',
    ownerName: { simpleText: 'MIT OpenCourseWare' },
    contents: [
      {
        playlistPanelVideoRenderer: {
          videoId: 'ba-HMvDn_vU',
          title: { simpleText: '1. Introduction' },
          lengthText: { simpleText: '1:19:56' },
          shortBylineText: { runs: [{ text: 'MIT OpenCourseWare' }] },
          navigationEndpoint: { watchEndpoint: { videoId: 'ba-HMvDn_vU', index: 0 } },
        },
      },
    ],
  }
  const page = parsePanel(panel)
  expect(page.title).toBe('MIT 9.13 The Human Brain')
  expect(page.channel).toBe('MIT OpenCourseWare')
  expect(page.items).toEqual([
    {
      videoId: 'ba-HMvDn_vU',
      index: 1,
      title: '1. Introduction',
      channel: 'MIT OpenCourseWare',
      views: '',
      seconds: 4796,
      published: null,
      playable: true,
    },
  ])
  expect(parsePanel(undefined).items).toEqual([])
})
