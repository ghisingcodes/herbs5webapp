// src/app/(public)/components/Product/ProductGrid.tsx
'use client'

import ProductCard from './ProductCard'
import { UserType } from '@/lib/types'
import { ProductWithDetail } from '@/lib/types'

interface ProductGridProps {
  products: ProductWithDetail[]           // Use ProductWithDetail for richer data
  user: any | null
  userType: UserType
  onToggleRecommended: (p: ProductWithDetail) => void
  onToggleSoldout: (p: ProductWithDetail) => void
  onAddToCart: (p: ProductWithDetail) => void
  onImageClick: (url: string) => void
}

export default function ProductGrid({
  products,
  user,
  userType,
  onToggleRecommended,
  onToggleSoldout,
  onAddToCart,
  onImageClick
}: ProductGridProps) {

  if (!products || products.length === 0) {
    return (
      <div className="text-center py-20 text-slate-500">
        등록된 상품이 없습니다.
      </div>
    )
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-4 sm:gap-6">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          user={user}
          userType={userType}
          onToggleRecommended={onToggleRecommended}
          onToggleSoldout={onToggleSoldout}
          onAddToCart={onAddToCart}
          onImageClick={onImageClick}
        />
      ))}
    </div>
  )
}