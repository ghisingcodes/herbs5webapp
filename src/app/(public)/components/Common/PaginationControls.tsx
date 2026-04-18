// components/common/PaginationControls.tsx
'use client'

import { ChevronsLeft, ChevronLeft, ChevronRight, ChevronsRight } from 'lucide-react'

interface PaginationControlsProps {
  currentPage: number
  totalPages: number
  onPageChange: (page: number) => void
  goToFirst: () => void
  goToLast: () => void
  goToPrev: () => void
  goToNext: () => void
}

export default function PaginationControls({
  currentPage,
  totalPages,
  onPageChange,
  goToFirst,
  goToLast,
  goToPrev,
  goToNext
}: PaginationControlsProps) {

  const getPageNumbers = (): (number | string)[] => {
    const pages: (number | string)[] = []

    if (totalPages <= 9) {
      // Show all pages if total is small
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i)
      }
      return pages
    }

    // Always show first 3 pages
    pages.push(1)
    pages.push(2)
    pages.push(3)

    // Calculate middle range (5 pages centered around currentPage)
    let middleStart = Math.max(4, currentPage - 2)
    let middleEnd = Math.min(totalPages - 3, currentPage + 2)

    // Add ellipsis before middle if needed
    if (middleStart > 4) {
      pages.push('........')
    }

    // Add middle 5 pages (or less if near edges)
    for (let i = middleStart; i <= middleEnd; i++) {
      pages.push(i)
    }

    // Add ellipsis after middle if needed
    if (middleEnd < totalPages - 3) {
      pages.push('........')
    }

    // Always show last 3 pages
    if (totalPages - 2 > middleEnd) {
      pages.push(totalPages - 2)
      pages.push(totalPages - 1)
      pages.push(totalPages)
    }

    return pages
  }

  const pageNumbers = getPageNumbers()

  return (
    <div className="flex justify-center items-center gap-1 sm:gap-2 px-4 py-8 max-w-7xl mx-auto flex-wrap">
      {/* First Page << */}
      <button
        onClick={goToFirst}
        disabled={currentPage === 1}
        className="px-3 py-2 rounded-lg border bg-white text-slate-700 border-slate-300 hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        title="첫 페이지"
      >
        <ChevronsLeft className="w-4 h-4" />
      </button>

      {/* Previous < */}
      <button
        onClick={goToPrev}
        disabled={currentPage === 1}
        className="px-3 py-2 rounded-lg border bg-white text-slate-700 border-slate-300 hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        title="이전 페이지"
      >
        <ChevronLeft className="w-4 h-4" />
      </button>

      {/* Page Numbers with custom ellipsis ........ */}
      {pageNumbers.map((page, index) => 
        typeof page === 'string' ? (
          <span
            key={`ellipsis-${index}`}
            className="px-4 py-2 text-slate-400 font-medium select-none"
          >
            ........
          </span>
        ) : (
          <button
            key={page}
            onClick={() => onPageChange(page)}
            className={`min-w-[36px] px-3 py-2 rounded-lg border text-sm font-medium transition-colors ${
              page === currentPage
                ? 'bg-emerald-600 text-white border-emerald-600'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100 hover:border-slate-400'
            }`}
          >
            {page}
          </button>
        )
      )}

      {/* Next > */}
      <button
        onClick={goToNext}
        disabled={currentPage === totalPages}
        className="px-3 py-2 rounded-lg border bg-white text-slate-700 border-slate-300 hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        title="다음 페이지"
      >
        <ChevronRight className="w-4 h-4" />
      </button>

      {/* Last Page >> */}
      <button
        onClick={goToLast}
        disabled={currentPage === totalPages}
        className="px-3 py-2 rounded-lg border bg-white text-slate-700 border-slate-300 hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        title="마지막 페이지"
      >
        <ChevronsRight className="w-4 h-4" />
      </button>
    </div>
  )
}