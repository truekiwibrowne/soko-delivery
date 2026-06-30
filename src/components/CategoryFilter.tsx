import type { Category, TenantConfig } from '../types'

interface Props {
  categories: Category[]
  selected: string | null
  onSelect: (id: string | null) => void
  tenant: TenantConfig
}

export function CategoryFilter({ categories, selected, onSelect, tenant }: Props) {
  if (categories.length === 0) return null
  return (
    <div className="bg-white border-b border-gray-100 sticky top-16 z-30">
      <div className="max-w-2xl mx-auto px-2 py-2">
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
          <button
            onClick={() => onSelect(null)}
            className="flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-all whitespace-nowrap"
            style={selected === null ? { backgroundColor: tenant.primaryColor, color: '#fff' } : { backgroundColor: '#f3f4f6', color: '#374151' }}
          >
            All
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => onSelect(cat.id)}
              className="flex-shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-all whitespace-nowrap"
              style={selected === cat.id ? { backgroundColor: tenant.primaryColor, color: '#fff' } : { backgroundColor: '#f3f4f6', color: '#374151' }}
            >
              {cat.icon && <span>{cat.icon}</span>}
              {cat.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
