"use client"

const CLASSIC_COLORS = [
  { name: 'Red', value: '#DC143C' },
  { name: 'Blue', value: '#4169E1' },
  { name: 'Green', value: '#228B22' },
  { name: 'Purple', value: '#9370DB' },
  { name: 'Gold', value: '#FFD700' },
  { name: 'Pink', value: '#FF69B4' },
  { name: 'Orange', value: '#FF8C00' },
  { name: 'Teal', value: '#008B8B' },
  { name: 'Brown', value: '#8B4513' },
  { name: 'Silver', value: '#C0C0C0' },
]

export default function ColorPicker({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const isClassicColor = CLASSIC_COLORS.some((color) => color.value.toLowerCase() === value.toLowerCase())

  return (
    <fieldset className="flex flex-col gap-2 sm:gap-3 min-w-0">
      <legend className="text-sm sm:text-base text-neutral-700 font-semibold">{label}</legend>
      <div className="flex flex-wrap items-center gap-2">
        {CLASSIC_COLORS.map((color) => {
          const selected = value.toLowerCase() === color.value.toLowerCase()
          return (
            <button
              key={color.value}
              type="button"
              onClick={() => onChange(color.value)}
              className={`h-10 w-10 sm:h-11 sm:w-11 rounded-xl border-2 transition-transform shadow-sm hover:scale-105 active:scale-95 touch-manipulation ${
                selected ? 'border-neutral-900 scale-105' : 'border-white'
              }`}
              style={{ backgroundColor: color.value }}
              aria-label={color.name}
              aria-pressed={selected}
            />
          )
        })}
        <label className="relative cursor-pointer">
          <span className="sr-only">Custom {label.toLowerCase()}</span>
          <span
            className={`h-10 w-10 sm:h-11 sm:w-11 rounded-xl border-2 shadow-sm flex items-center justify-center ${
              !isClassicColor ? 'border-neutral-900' : 'border-neutral-300'
            }`}
            style={{ backgroundColor: !isClassicColor ? value : '#ffffff' }}
          >
            {isClassicColor && (
              <svg className="w-5 h-5 text-neutral-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
              </svg>
            )}
          </span>
          <input
            type="color"
            value={/^#[0-9a-fA-F]{6}$/.test(value) ? value : '#CC5500'}
            onChange={(e) => onChange(e.target.value)}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            aria-label={`Custom ${label.toLowerCase()}`}
          />
        </label>
      </div>
    </fieldset>
  )
}
