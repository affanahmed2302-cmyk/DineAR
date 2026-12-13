import { useSearchParams } from 'react-router-dom'

const VALID_TABLES = ['T01', 'T02', 'T03', 'T04', 'T05'] as const

export function useTableId(): string {
  const [params] = useSearchParams()
  const raw = (params.get('table') || '').toUpperCase().trim()
  if (VALID_TABLES.includes(raw as (typeof VALID_TABLES)[number])) {
    return raw
  }
  // Default for demo when no QR param present
  return 'T01'
}

export { VALID_TABLES }
