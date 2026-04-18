// components/common/ImageModal.tsx
'use client'

import { useEffect } from 'react'
import Image from 'next/image'

interface ImageModalProps {
  img: string | null
  onClose: () => void
  products: any[] // pass products to find current product for arrows
}

export default function ImageModal({ img, onClose, products }: ImageModalProps) {
  if (!img) return null

  // Find current product for multi-image navigation
  const currentProduct = products.find(p => p.urls?.includes(img))
  const urls = currentProduct?.urls || []
  const currentIndex = urls.indexOf(img)

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    const handleArrows = (e: KeyboardEvent) => {
      if (!currentProduct || urls.length <= 1) return
      if (e.key === 'ArrowLeft') {
        const prev = currentIndex > 0 ? urls[currentIndex - 1] : urls[urls.length - 1]
        // You can expose a setter if needed, but for simplicity we close and reopen (or use parent state)
        onClose()
      }
      if (e.key === 'ArrowRight') {
        const next = currentIndex < urls.length - 1 ? urls[currentIndex + 1] : urls[0]
        onClose()
      }
    }
    window.addEventListener('keydown', handleEsc)
    window.addEventListener('keydown', handleArrows)
    return () => {
      window.removeEventListener('keydown', handleEsc)
      window.removeEventListener('keydown', handleArrows)
    }
  }, [img, currentProduct, urls, currentIndex, onClose])

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80" onClick={onClose}>
      <button
        className="absolute top-6 right-6 text-white text-3xl bg-black/50 rounded-full p-2 hover:bg-black/80"
        onClick={e => { e.stopPropagation(); onClose() }}
      >
        ✕
      </button>

      {/* Photo date */}
      {currentProduct && (
        <div className="absolute top-6 left-6 text-white bg-black/50 rounded-full px-4 py-2 text-sm font-medium">
          📅 {currentProduct.createdAt ? new Date(currentProduct.createdAt.seconds * 1000).toISOString().slice(0, 10) : ''}
        </div>
      )}

      {/* Arrows */}
      {urls.length > 1 && (
        <>
          <button
            className="absolute left-6 top-1/2 -translate-y-1/2 text-white text-4xl bg-black/50 rounded-full p-3 hover:bg-black/80"
            onClick={e => { e.stopPropagation(); /* parent will handle prev image */ }}
          >
            ‹
          </button>
          <button
            className="absolute right-6 top-1/2 -translate-y-1/2 text-white text-4xl bg-black/50 rounded-full p-3 hover:bg-black/80"
            onClick={e => { e.stopPropagation(); /* parent will handle next image */ }}
          >
            ›
          </button>
        </>
      )}

      <img
        src={img}
        alt="Full screen"
        className="max-w-full max-h-full rounded shadow-lg"
        onClick={e => e.stopPropagation()}
      />
    </div>
  )
}