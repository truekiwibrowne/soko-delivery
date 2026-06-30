import type { OrderStatus } from '../types'
import { ORDER_STATUS_LABELS } from '../types'

const COLORS: Record<OrderStatus, { bg: string; text: string; dot: string }> = {
  pending:    { bg: 'bg-yellow-50',  text: 'text-yellow-800', dot: 'bg-yellow-400' },
  confirmed:  { bg: 'bg-blue-50',    text: 'text-blue-800',   dot: 'bg-blue-500'   },
  preparing:  { bg: 'bg-orange-50',  text: 'text-orange-800', dot: 'bg-orange-500' },
  ready:      { bg: 'bg-purple-50',  text: 'text-purple-800', dot: 'bg-purple-500' },
  delivering: { bg: 'bg-indigo-50',  text: 'text-indigo-800', dot: 'bg-indigo-500' },
  delivered:  { bg: 'bg-green-50',   text: 'text-green-800',  dot: 'bg-green-500'  },
  cancelled:  { bg: 'bg-red-50',     text: 'text-red-800',    dot: 'bg-red-500'    },
}

export function StatusBadge({ status }: { status: OrderStatus }) {
  const c = COLORS[status]
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${c.bg} ${c.text}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${c.dot}`} />
      {ORDER_STATUS_LABELS[status]}
    </span>
  )
}
