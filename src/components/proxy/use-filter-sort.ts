import delayManager from '@/services/delay'
import type {
  ResolvedMemberOccurrence,
  ResolvedProxyMember,
} from '@/types/proxy-view'
import { compareByDelay, DEFAULT_DELAY_TIMEOUT } from '@/utils/delay'

import { filterProxyMembers, type ProxySearchState } from './proxy-filter'

export { isDelayFilter, type ProxySearchState } from './proxy-filter'

export type ProxySortType = 0 | 1 | 2

export function filterSort(
  members: ResolvedMemberOccurrence[],
  groupName: string,
  filterText: string,
  sortType: ProxySortType,
  latencyTimeout?: number,
  searchState?: ProxySearchState,
) {
  const readLatency = (member: ResolvedProxyMember) =>
    delayManager.getDelayFix(member, groupName)

  const matchingMembers = filterProxyMembers(
    members,
    filterText,
    readLatency,
    searchState,
  )
  return sortProxies(matchingMembers, sortType, readLatency, latencyTimeout)
}

function sortProxies(
  members: ResolvedMemberOccurrence[],
  sortType: ProxySortType,
  readLatency: (member: ResolvedProxyMember) => number,
  latencyTimeout?: number,
) {
  if (!members) return []
  if (sortType === 0) return members

  const timeoutMs =
    typeof latencyTimeout === 'number' && latencyTimeout > 0
      ? latencyTimeout
      : DEFAULT_DELAY_TIMEOUT

  if (sortType === 1 && members.length > 1) {
    return members
      .map((occurrence) => ({
        occurrence,
        latencyMs: readLatency(occurrence.member),
      }))
      .sort((a, b) => compareByDelay(a.latencyMs, b.latencyMs, timeoutMs))
      .map(({ occurrence }) => occurrence)
  }

  const orderedMembers = members.slice()
  if (sortType !== 1) {
    orderedMembers.sort((a, b) =>
      a.member.ref.name.localeCompare(b.member.ref.name),
    )
  }
  return orderedMembers
}
