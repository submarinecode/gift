"use client"
import { useId, useState } from 'react'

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
  const id = useId()
  const customColorId = `${id}-custom`
  const [showCustomPicker, setShowCustomPicker] = useState(false)
  
  // Check if current value is one of the classic colors
  const isClassicColor = CLASSIC_COLORS.some(color => color.value.toLowerCase() === value.toLowerCase())
  
  return (
    <div className="flex flex-col gap-2 sm:gap-3">
      <label htmlFor={id} className="text-sm sm:text-base text-neutral-700 font-semibold">{label}</label>
      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
        {CLASSIC_COLORS.slice(0, 5).map((color) => (
          <button
            key={color.value}
            type="button"
            onClick={() => {
              onChange(color.value)
              setShowCustomPicker(false)
            }}
            className={`h-10 sm:h-12 w-10 sm:w-12 rounded-xl border-2 transition-all shadow-sm hover:scale-110 active:scale-95 touch-manipulation ${
              value.toLowerCase() === color.value.toLowerCase()
                ? 'border-neutral-800 shadow-md scale-110'
                : 'border-neutral-200 hover:border-neutral-300'
            }`}
            style={{ backgroundColor: color.value }}
            aria-label={`Select ${color.name}`}
            title={color.name}
          />
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2 sm:gap-3 sm:hidden">
        {CLASSIC_COLORS.slice(5).map((color) => (
          <button
            key={color.value}
            type="button"
            onClick={() => {
              onChange(color.value)
              setShowCustomPicker(false)
            }}
            className={`h-10 w-10 rounded-xl border-2 transition-all shadow-sm hover:scale-110 active:scale-95 touch-manipulation ${
              value.toLowerCase() === color.value.toLowerCase()
                ? 'border-neutral-800 shadow-md scale-110'
                : 'border-neutral-200 hover:border-neutral-300'
            }`}
            style={{ backgroundColor: color.value }}
            aria-label={`Select ${color.name}`}
            title={color.name}
          />
        ))}
        <label htmlFor={customColorId} className="relative cursor-pointer group">
          <div 
            className={`h-10 w-10 rounded-xl border-2 transition-all shadow-sm hover:scale-110 active:scale-95 touch-manipulation flex items-center justify-center ${
              !isClassicColor
                ? 'border-neutral-800 shadow-md scale-110'
                : 'border-neutral-200 hover:border-neutral-300'
            }`}
            style={{ backgroundColor: !isClassicColor ? value : '#ffffff' }}
          >
            {isClassicColor && (
              <svg className="w-5 h-5 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
              </svg>
            )}
          </div>
          <input 
            id={customColorId} 
            type="color" 
            value={value} 
            onChange={(e) => {
              onChange(e.target.value)
              setShowCustomPicker(true)
            }} 
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" 
          />
        </label>
      </div>
      <div className="hidden sm:flex items-center gap-2 sm:gap-3">
        {CLASSIC_COLORS.slice(5).map((color) => (
          <button
            key={color.value}
            type="button"
            onClick={() => {
              onChange(color.value)
              setShowCustomPicker(false)
            }}
            className={`h-10 sm:h-12 w-10 sm:w-12 rounded-xl border-2 transition-all shadow-sm hover:scale-110 active:scale-95 touch-manipulation ${
              value.toLowerCase() === color.value.toLowerCase()
                ? 'border-neutral-800 shadow-md scale-110'
                : 'border-neutral-200 hover:border-neutral-300'
            }`}
            style={{ backgroundColor: color.value }}
            aria-label={`Select ${color.name}`}
            title={color.name}
          />
        ))}
        <label htmlFor={customColorId} className="relative cursor-pointer group">
          <div 
            className={`h-10 sm:h-12 w-10 sm:w-12 rounded-xl border-2 transition-all shadow-sm hover:scale-110 active:scale-95 touch-manipulation flex items-center justify-center ${
              !isClassicColor
                ? 'border-neutral-800 shadow-md scale-110'
                : 'border-neutral-200 hover:border-neutral-300'
            }`}
            style={{ backgroundColor: !isClassicColor ? value : '#ffffff' }}
          >
            {isClassicColor && (
              <svg className="w-5 h-5 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
              </svg>
            )}
          </div>
          <input 
            id={customColorId} 
            type="color" 
            value={value} 
            onChange={(e) => {
              onChange(e.target.value)
              setShowCustomPicker(true)
            }} 
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" 
          />
        </label>
      </div>
    </div>
  )
}

