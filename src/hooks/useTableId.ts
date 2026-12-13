import { useSearchParams } from 'react-router-dom'

export const VALID_TABLES = ['T01', 'T02', 'T03', 'T04', 'T05'] as const
export type ValidTableId = (typeof VALID_TABLES)[number]

export function isValidTableId(value: string | null | undefined): value is ValidTableId {
  if (!value) return false
  return (VALID_TABLES as readonly string[]).includes(value.toUpperCase().trim())
}

/**
 * Returns the table ID from ?table= only when valid.
 * Returns null for missing or invalid values — callers must show InvalidTable screen.
 * Never silently defaults to T01.
 */
export function useTableId(): ValidTableId | null {
  const [params] = useSearchParams()
  const raw = (params.get('table') || '').toUpperCase().trim()
  if (isValidTableId(raw)) return raw
  return null
}

export function tableQuery(tableId: string | null): string {
  return tableId ? `?table=${tableId}` : ''
}
