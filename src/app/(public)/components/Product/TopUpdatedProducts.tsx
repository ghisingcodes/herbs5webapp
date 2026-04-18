'use client'

import Image from 'next/image'
import Link from 'next/link'
import { ProductWithDetail } from '@/lib/types'
import { CalendarDays, Package, Tag, ShoppingCart, Star } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

type Props = {
  latelyUpdatedProducts: ProductWithDetail[]
  loading: boolean
  isLoggedIn: boolean
  onAddToCart: (product: ProductWithDetail) => void   // Fixed: pass product
}

export default function TopUpdatedProducts({
  latelyUpdatedProducts,
  loading,
  isLoggedIn,
  onAddToCart
}: Props) {

  // Safe date parser
  const getSafeTime = (val: any): number | null => {
    if (!val) return null
    if (val?._seconds) return val._seconds * 1000
    if (val?.seconds) return val.seconds * 1000
    if (val instanceof Date) return val.getTime()
    if (typeof val === 'number') return val
    if (typeof val === 'string') {
      const parsed = Date.parse(val)
      return isNaN(parsed) ? null : parsed
    }
    return null
  }

  const getDaysAgo = (val: any): number | null => {
    const timestamp = getSafeTime(val)
    if (!timestamp) return null
    return Math.floor((Date.now() - timestamp) / (1000 * 60 * 60 * 24))
  }

  if (loading) {
    return (
      <section className="w-full py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col items-center mb-10">
            <div className="h-8 w-52 bg-slate-200 animate-pulse rounded" />
            <div className="w-24 h-[3px] bg-slate-200 mt-3 rounded" />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className="bg-slate-100 rounded-2xl h-80 animate-pulse" />
            ))}
          </div>
        </div>
      </section>
    )
  }

  if (!latelyUpdatedProducts || latelyUpdatedProducts.length === 0) {
    return null
  }

  return (
    <section className="w-full py-12 bg-white">
      <div className="max-w-7xl mx-auto px-4">

        {/* Header */}
        <div className="flex flex-col items-center justify-center mb-10">
          <h2 className="text-3xl font-bold text-slate-900 tracking-tight">
            🆕 최근 업데이트된 상품
          </h2>
          <div className="w-28 h-[3px] bg-emerald-500 mt-3 rounded-full" />
        </div>

        {/* Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">

          {latelyUpdatedProducts.map((product) => {
            const mainImage = product.urls?.[0]
            const daysAgo = getDaysAgo(product.updatedAt || product.createdAt)

            const price = product.price || (product as any).bestPrice || 0
            const isSoldOut = 
              product.soldout === 'soldout' || 
              product.soldout === true || 
              product.soldout === '품절'

            return (
              <div
                key={product.id}
                className="group bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col"
              >
                {/* Image */}
                <div className="relative aspect-square bg-slate-100 overflow-hidden">
                  {mainImage ? (
                    <Image
                      src={mainImage}
                      alt={product.product}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="h-full flex items-center justify-center text-slate-300 text-6xl">
                      🌱
                    </div>
                  )}

                  {/* Badges */}
                  <div className="absolute top-3 left-3 flex flex-wrap gap-1">
                    {product.recommended && (
                      <Badge className="bg-yellow-400 text-white text-xs">추천</Badge>
                    )}
                    {product.detail?.edible && (
                      <Badge className="bg-emerald-600 text-white text-xs">식용</Badge>
                    )}
                    {product.detail?.fragrance && (
                      <Badge className="bg-purple-600 text-white text-xs">향기</Badge>
                    )}
                  </div>

                  {/* Sold Out Overlay */}
                  {isSoldOut && (
                    <div className="absolute inset-0 bg-black/70 flex items-center justify-center">
                      <span className="text-white font-bold text-lg tracking-wider">품절</span>
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="p-4 flex-1 flex flex-col">

                  <h3 className="font-semibold text-base leading-tight line-clamp-2 text-slate-900 group-hover:text-emerald-700 transition-colors">
                    {product.product}
                  </h3>

                  {product.size && (
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-2">
                      <Package className="w-3.5 h-3.5" />
                      {product.size}
                    </div>
                  )}

                  {/* Updated Time */}
                  <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-1">
                    <CalendarDays className="w-3.5 h-3.5" />
                    {daysAgo === null ? '날짜 없음' : 
                     daysAgo === 0 ? '오늘 업데이트' : `${daysAgo}일 전`}
                  </div>

                  {/* Price */}
                  <div className="mt-auto pt-4">
                    {isLoggedIn ? (
                      price > 0 ? (
                        <div className="text-xl font-bold text-emerald-600">
                          ₩{price.toLocaleString()}
                        </div>
                      ) : (
                        <div className="text-sm text-slate-400">가격 문의</div>
                      )
                    ) : (
                      <div className="text-sm text-slate-400">로그인 후 가격 확인</div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2 mt-4">
                    <Link href={`/description/${product.id}`} className="flex-1">
                      <Button variant="outline" size="sm" className="w-full text-xs">
                        상세보기
                      </Button>
                    </Link>

                    <Button
                      size="sm"
                      className="flex-1 text-xs"
                      onClick={() => onAddToCart(product)}
                      disabled={isSoldOut}
                    >
                      <ShoppingCart className="w-3.5 h-3.5 mr-1" />
                      담기
                    </Button>
                  </div>
                </div>
              </div>
            )
          })}

        </div>
      </div>
    </section>
  )
}