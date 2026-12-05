import { costOverTime, type CostOverTime } from '@/lib/cost'
import { cleanUpOutlook, growthRows, type CleanUpOutlook } from '@/lib/forecast'
import type { GrowthRateSource, StorageOverview, StorageRow } from '@/types/storage'
import { sumBytes } from './storageOverview'

export type CleanUpHint =
  | 'firstDay'
  | 'trendUnread'
  | 'counted'
  | 'countedNothingToArchive'
  | 'nothingRemovable'
  | 'nothingToClean'

export interface CleanUpHintInputs {
  removableBytes: number
  rateSource: GrowthRateSource
  trendRead: boolean
  candidates: number
}

export function cleanUpHint({ removableBytes, rateSource, trendRead, candidates }: CleanUpHintInputs): CleanUpHint {
  if (removableBytes <= 0) return candidates > 0 ? 'nothingRemovable' : 'nothingToClean'
  if (rateSource === 'none') return trendRead ? 'firstDay' : 'trendUnread'
  return candidates > 0 ? 'counted' : 'countedNothingToArchive'
}

export interface ArchiveImpact {
  picked: StorageRow[]
  archivedBytes: number
  removableBytes: number
  trendRows: Record<string, unknown>[]
  cost: CostOverTime
  outlook: CleanUpOutlook
  cleansUp: boolean
  hint: CleanUpHint
}

export function buildArchiveImpact(
  overview: StorageOverview,
  pickedIds: ReadonlySet<string>,
): ArchiveImpact {
  const { growth, sharePoint, cost, archive } = overview
  const picked = archive.sites.filter((site) => pickedIds.has(site.id))
  const archivedBytes = sumBytes(picked)
  const removableBytes = growth.afterCleanUp.removableBytes + archivedBytes
  return {
    picked,
    archivedBytes,
    removableBytes,
    trendRows: growthRows(growth.points, archivedBytes),
    cost: costOverTime(growth.points, sharePoint.entitledBytes, cost.ratePerGb, archivedBytes),
    outlook:
      archivedBytes > 0
        ? cleanUpOutlook(growth.points, archivedBytes, sharePoint.entitledBytes)
        : {
            endBytes: growth.afterCleanUp.endBytes,
            staysUnderEntitlement: growth.afterCleanUp.staysUnderEntitlement,
          },
    cleansUp: growth.afterCleanUp.applies && growth.afterCleanUp.removableBytes > 0,
    hint: cleanUpHint({
      removableBytes,
      rateSource: growth.rateSource,
      trendRead: sharePoint.trendRead,
      candidates: archive.sites.length,
    }),
  }
}
