import {
  memberDetails,
  type ResolvedMemberOccurrence,
  type ResolvedProxyMember,
} from '@/types/proxy-view'
import { compileStringMatcher } from '@/utils/search-matcher'

export type ProxySearchState = {
  matchCase?: boolean
  matchWholeWord?: boolean
  useRegularExpression?: boolean
}

const latencyPattern = /delay([=<>])(\d+|timeout|error)/i
const proxyTypePattern = /type=(.*)/i

export const isDelayFilter = (filterText: string) =>
  latencyPattern.test(filterText.trim())

export function filterProxyMembers(
  members: ResolvedMemberOccurrence[],
  filterText: string,
  readLatency: (member: ResolvedProxyMember) => number,
  searchState?: ProxySearchState,
) {
  const query = filterText.trim()
  if (!query) return members

  const latencyMatch = latencyPattern.exec(query)
  if (latencyMatch) {
    const operator = latencyMatch[1]
    const requestedValue = latencyMatch[2].toLowerCase()
    const threshold =
      requestedValue === 'error'
        ? 1e5
        : requestedValue === 'timeout'
          ? 3000
          : Number(requestedValue)

    return members.filter(({ member }) => {
      const latencyMs = readLatency(member)

      if (latencyMs < 0) return false
      if (operator === '=' && requestedValue === 'error') return latencyMs >= 1e5
      if (operator === '=' && requestedValue === 'timeout')
        return latencyMs < 1e5 && latencyMs >= 3000
      if (operator === '=') return latencyMs === threshold
      if (operator === '<') return latencyMs <= threshold
      if (operator === '>') return latencyMs >= threshold
      return false
    })
  }

  const proxyTypeMatch = proxyTypePattern.exec(query)
  if (proxyTypeMatch) {
    const requestedType = proxyTypeMatch[1].toLowerCase()
    return members.filter(({ member }) =>
      (memberDetails(member)?.type ?? '').toLowerCase().includes(requestedType),
    )
  }

  const {
    matchCase = false,
    matchWholeWord = false,
    useRegularExpression = false,
  } = searchState ?? {}
  const nameMatcher = compileStringMatcher(query, {
    matchCase,
    matchWholeWord,
    useRegularExpression,
  })

  if (!nameMatcher.isValid) return []
  return members.filter(({ member }) => nameMatcher.matcher(member.ref.name))
}
