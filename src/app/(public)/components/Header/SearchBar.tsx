// components/Header/SearchBar.tsx
'use client'

interface SearchBarProps {
  search: string
  setSearch: (v: string) => void
  className?: string
}

export default function SearchBar({ search, setSearch, className = '' }: SearchBarProps) {
  return (
    <div className={`relative w-full group ${className}`}>
      <input
        className="w-full pl-11 pr-4 py-2.5 rounded-full bg-slate-100 hover:bg-slate-50 border border-transparent hover:border-emerald-200 focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all duration-300 text-sm text-slate-900 placeholder-slate-400 outline-none"
        placeholder="찾으시는 허브나 식물을 검색해보세요"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      <label className="absolute left-0 top-0 bottom-0 pl-4 flex items-center cursor-pointer">
        <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-slate-400 group-focus-within:text-emerald-500 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
      </label>
    </div>
  )
}