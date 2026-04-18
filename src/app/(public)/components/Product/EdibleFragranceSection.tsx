'use client'

import Image from 'next/image'
import Link from 'next/link'
import { ProductWithDetail } from '@/lib/types'
import { Badge } from '@/components/ui/badge'
import { ShoppingCart, Star, StarOff, Info, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'

type Props = {
  edibleProducts: ProductWithDetail[]
  fragranceProducts: ProductWithDetail[]
  isLoggedIn: boolean
  loading?: boolean
  onAddToCart?: (product: ProductWithDetail) => void
}

export default function EdibleFragranceSection({
  edibleProducts,
  fragranceProducts,
  isLoggedIn,
  loading = false,
  onAddToCart
}: Props) {

  const SkeletonCard = () => (
    <div className="flex gap-4 border rounded-xl p-3 animate-pulse bg-white">
      <div className="w-2/5 h-40 bg-slate-200 rounded-lg" />
      <div className="flex-1 space-y-2">
        <div className="h-4 bg-slate-200 rounded w-3/4" />
        <div className="h-3 bg-slate-200 rounded w-1/2" />
        <div className="h-3 bg-slate-200 rounded w-full" />
      </div>
    </div>
  )

  // ================= LOADING STATE =================
  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-10">
        <div className="flex flex-col items-center mb-10">
          <div className="h-8 w-64 bg-slate-200 rounded animate-pulse" />
          <div className="w-28 h-[3px] bg-slate-200 mt-3 rounded" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      </div>
    )
  }

  const isEmpty = edibleProducts.length === 0 && fragranceProducts.length === 0

  if (isEmpty) return null

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">

      {/* TITLE */}
      <div className="flex flex-col items-center justify-center mb-10">
        <h2 className="text-3xl font-bold text-slate-900 text-center tracking-tight">
          🌿 특별 추천 제품
        </h2>
        <div className="w-32 h-[3px] bg-emerald-500 mt-3 rounded-full"></div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

        {/* ================= EDIBLE SECTION ================= */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <span className="text-2xl">🥗</span>
              <h3 className="text-xl font-semibold text-slate-800">식용 제품</h3>
            </div>

            <Link
              href="/shop?type=edible"
              className="text-sm text-emerald-600 hover:text-emerald-700 hover:underline flex items-center gap-1"
            >
              더 보기 →
            </Link>
          </div>

          {edibleProducts.length === 0 ? (
            <p className="text-muted-foreground py-8 text-center">식용 제품이 없습니다.</p>
          ) : (
            <div className="flex flex-col gap-4">
              {edibleProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  isLoggedIn={isLoggedIn}
                  onAddToCart={onAddToCart}
                />
              ))}
            </div>
          )}
        </div>

        {/* ================= FRAGRANCE SECTION ================= */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <span className="text-2xl">🌸</span>
              <h3 className="text-xl font-semibold text-slate-800">향기 제품</h3>
            </div>

            <Link
              href="/shop?type=fragrance"
              className="text-sm text-emerald-600 hover:text-emerald-700 hover:underline flex items-center gap-1"
            >
              더 보기 →
            </Link>
          </div>

          {fragranceProducts.length === 0 ? (
            <p className="text-muted-foreground py-8 text-center">향기 제품이 없습니다.</p>
          ) : (
            <div className="flex flex-col gap-4">
              {fragranceProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  isLoggedIn={isLoggedIn}
                  onAddToCart={onAddToCart}
                />
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  )
}

/* ================= PRODUCT CARD ================= */

function ProductCard({
  product,
  isLoggedIn,
  onAddToCart
}: {
  product: ProductWithDetail & {
    price?: number
    priceSource?: 'sales' | 'price' | null
  }
  isLoggedIn: boolean
  onAddToCart?: (product: ProductWithDetail) => void
}) {

  const mainImg = product.urls?.[0] || product.urls?.[0]
  const description = product.detail?.description || ''
  const shortDescription = description.length > 65 
    ? description.slice(0, 65) + '...' 
    : description

  const price = product.price ?? (product as any).bestPrice
  const priceSource = product.priceSource ?? (product as any).bestSource

  const isSoldOut = product.soldout === 'soldout' || 
                    product.soldout === true || 
                    product.soldout === '품절'

  return (
    <div className="flex gap-4 border rounded-2xl p-4 bg-white shadow-sm hover:shadow-md transition-shadow">

      {/* IMAGE */}
      <div className="relative w-2/5 aspect-[4/3] rounded-xl overflow-hidden bg-muted flex-shrink-0">
        {mainImg ? (
          <Image
            src={mainImg}
            alt={product.product}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 40vw, 200px"
          />
        ) : (
          <div className="h-full flex items-center justify-center text-muted-foreground">
            <AlertCircle className="w-8 h-8" />
          </div>
        )}
      </div>

      {/* CONTENT */}
      <div className="flex-1 flex flex-col">

        <div className="flex-1">
          {/* Name + Recommended */}
          <div className="flex items-start justify-between">
            <h4 className="font-semibold text-base leading-tight pr-2">
              {product.product}
            </h4>
            {product.recommended && (
              <Star className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" />
            )}
          </div>

          {/* Price & Status */}
          <div className="mt-2 flex items-center gap-2 flex-wrap">
            {isLoggedIn ? (
              price && price > 0 ? (
                <span className="font-semibold text-lg text-emerald-600">
                  ₩{price.toLocaleString()}
                </span>
              ) : (
                <span className="text-sm text-muted-foreground">가격 문의</span>
              )
            ) : (
              <span className="text-sm text-muted-foreground">로그인 후 가격 확인</span>
            )}

            <Badge 
              variant={isSoldOut ? "destructive" : "secondary"}
              className="text-xs"
            >
              {isSoldOut ? '품절' : '판매중'}
            </Badge>

            {priceSource === 'sales' && (
              <Badge variant="outline" className="text-xs border-blue-200 text-blue-600">
                실거래가
              </Badge>
            )}
          </div>

          {/* Size */}
          {product.size && (
            <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
              <Info className="w-3.5 h-3.5" />
              크기: {product.size}
            </p>
          )}

          {/* Short Description */}
          {shortDescription && (
            <p className="text-xs text-slate-600 mt-2 line-clamp-2">
              {shortDescription}
            </p>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-2 mt-4">
          {onAddToCart && (
            <Button
              size="sm"
              className="flex-1 text-xs"
              onClick={() => onAddToCart(product)}
              disabled={isSoldOut}
            >
              <ShoppingCart className="w-4 h-4 mr-1.5" />
              장바구니
            </Button>
          )}

          <Link href={`/description/${product.id}`} className="flex-1">
            <Button size="sm" variant="outline" className="w-full text-xs">
              상세보기
            </Button>
          </Link>
        </div>

      </div>
    </div>
  )
}