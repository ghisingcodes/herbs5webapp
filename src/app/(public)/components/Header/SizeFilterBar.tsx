// components/Header/SizeFilterBar.tsx
'use client'

const SIZE_OPTIONS = ["전체", "10cm", "15cm", "18cm", "21cm", "24cm", "30cm", "특대"]

interface SizeFilterBarProps {
  selectedSize: number
  setSelectedSize: (idx: number) => void
}

export default function SizeFilterBar({ selectedSize, setSelectedSize }: SizeFilterBarProps) {
  return (
    <div className="border-t border-slate-100 bg-white">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center h-12 gap-6 overflow-x-auto scrollbar-hide">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex-shrink-0">Filter Size</span>
          <div className="h-4 w-px bg-slate-200 flex-shrink-0"></div>
          <div className="flex items-center gap-1">
            {SIZE_OPTIONS.map((size, idx) => (
              <button
                key={size}
                className={`px-3 py-1 text-sm font-medium rounded-full transition-all duration-200 whitespace-nowrap ${
                  selectedSize === idx
                    ? "bg-slate-900 text-white shadow-md transform scale-105"
                    : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                }`}
                onClick={() => setSelectedSize(idx)}
              >
                {size}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}