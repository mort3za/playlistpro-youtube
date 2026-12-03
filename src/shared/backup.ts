import type { Data } from './storage'
import { DEFAULT_SETTINGS } from './types'

export const BACKUP_APP = 'playlistpro'

export interface Backup extends Data {
  app: typeof BACKUP_APP
  version: 1
  exportedAt: number
}

export function makeBackup(data: Data, now = Date.now()): Backup {
  return { app: BACKUP_APP, version: 1, exportedAt: now, ...data }
}

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v)

/** The backup in a file, or null when the file is not a PlaylistPro backup. */
export function readBackup(json: unknown): Backup | null {
  if (!isRecord(json) || json.app !== BACKUP_APP || json.version !== 1) return null
  for (const key of ['settings', 'watched', 'playlists', 'progress', 'views']) {
    if (!isRecord(json[key])) return null
  }
  return json as unknown as Backup
}

/**
 * Join a backup into the data here. Nothing here is lost: watched marks and saved playlists of
 * both are kept, the newer last video of a playlist wins, and the settings of the backup win.
 */
export function mergeBackup(local: Data, backup: Backup): Data {
  const progress = { ...local.progress }
  for (const [id, p] of Object.entries(backup.progress)) {
    if (!progress[id] || progress[id].at < p.at) progress[id] = p
  }
  return {
    settings: { ...DEFAULT_SETTINGS, ...local.settings, ...backup.settings },
    watched: { ...backup.watched, ...local.watched },
    playlists: { ...backup.playlists, ...local.playlists },
    progress,
    views: { ...local.views, ...backup.views },
  }
}
