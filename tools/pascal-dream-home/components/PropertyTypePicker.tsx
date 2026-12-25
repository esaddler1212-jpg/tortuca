import { Building2, Hammer, Home } from 'lucide-react'
import { PROPERTY_COPY, type PropertyType } from '@/lib/types'
import { PROPERTY_TYPES } from '@/lib/property-type'

const ICONS: Record<PropertyType, typeof Home> = {
  home: Home,
  apartment: Building2,
  condo: Building2,
  warehouse: Hammer,
}

export function PropertyTypePicker({
  value,
  onChange,
  variant = 'compact',
  disabled,
  showSelection = true,
}: {
  value: PropertyType
  onChange: (type: PropertyType) => void
  variant?: 'compact' | 'cards'
  disabled?: boolean
  /** When false (property-type step), no card appears pre-selected. */
  showSelection?: boolean
}) {
  const selected = showSelection ? value : null
  if (variant === 'cards') {
    return (
      <section className="grid gap-4 sm:grid-cols-2">
        {PROPERTY_TYPES.map((key) => {
          const meta = PROPERTY_COPY[key]
          const Icon = ICONS[key]
          const isSelected = selected === key
          return (
            <button
              className={[
                'group flex flex-col items-start gap-3 rounded-2xl border p-6 text-left shadow-sm transition',
                isSelected
                  ? 'border-indigo-500 bg-indigo-50/50 ring-2 ring-indigo-200'
                  : 'border-slate-200 bg-white hover:border-indigo-300 hover:shadow-md',
                disabled ? 'pointer-events-none opacity-60' : '',
              ].join(' ')}
              key={key}
              onClick={() => onChange(key)}
              type="button"
            >
              <span
                className={[
                  'flex size-11 items-center justify-center rounded-xl transition',
                  isSelected
                    ? 'bg-indigo-100 text-indigo-800'
                    : 'bg-indigo-50 text-indigo-700 group-hover:bg-indigo-100',
                ].join(' ')}
              >
                <Icon className="size-5" />
              </span>
              <span>
                <span className="block font-semibold text-lg text-slate-900">{meta.title}</span>
                <span className="mt-1 block text-slate-600 text-sm leading-relaxed">
                  {meta.tagline}
                </span>
              </span>
            </button>
          )
        })}
      </section>
    )
  }

  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Property type">
      {PROPERTY_TYPES.map((key) => {
        const meta = PROPERTY_COPY[key]
        const Icon = ICONS[key]
        const isSelected = selected === key
        return (
          <button
            className={[
              'inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm transition',
              isSelected
                ? 'border-indigo-600 bg-indigo-50 font-medium text-indigo-800'
                : 'border-slate-200 text-slate-600 hover:border-slate-300',
              disabled ? 'pointer-events-none opacity-60' : '',
            ].join(' ')}
            key={key}
            onClick={() => onChange(key)}
            type="button"
          >
            <Icon className="size-3.5 shrink-0" />
            {meta.title}
          </button>
        )
      })}
    </div>
  )
}