import { Navigate } from 'react-router-dom'
import { useTableId } from '../hooks/useTableId'
import Home from './Home'

/** /menu forces the menu view (skips welcome). */
export default function MenuPage() {
  const tableId = useTableId()
  if (!tableId) return <Navigate to="/invalid-table" replace />
  // Reuse Home which detects /menu path
  return <Home />
}
