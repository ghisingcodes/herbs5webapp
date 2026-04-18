'use client'
import { useRef, useState, useEffect } from "react";
import Image from 'next/image'
import Link from 'next/link'
import { ShoppingCart, Star } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ProductWithDetail } from '@/lib/types'

interface Props {
  featuredProducts: ProductWithDetail[]
  isLoggedIn: boolean
  onAddToCart: (product: ProductWithDetail) => void
  loading?: boolean
}

export default function FeaturedProductsSlider({
  featuredProducts,
  isLoggedIn,
  onAddToCart,
  loading = false
}: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const [paused, setPaused] = useState(false)

  const speed = 0.8 // slightly faster for better feel

  // Continuous horizontal scroll animation
  useEffect(() => {
    let animationId: number

    const step = () => {
      if (!containerRef.current || paused) {
        animationId = requestAnimationFrame(step)
        return
      }

      containerRef.current.scrollLeft += speed

      // Reset when half way through duplicated content
      if (
        containerRef.current.scrollLeft >=
        containerRef.current.scrollWidth / 2
      ) {
        containerRef.current.scrollLeft = 0
      }

      animationId = requestAnimationFrame(step)
    }

    animationId = requestAnimationFrame(step)

    return () => cancelAnimationFrame(animationId)
  }, [paused])

  // Skeleton Card
  const SkeletonCard = () => (
    <div className="min-w-[180px] bg-white border border-slate-200 rounded-2xl overflow-hidden animate-pulse">
      <div className="h-[130px] bg-slate-200" />
      <div className="p-3 space-y-2">
        <div className="h-4 bg-slate-200 rounded w-4/5 mx-auto" />
        <div className="h-3 bg-slate-200 rounded w-1/2 mx-auto" />
        <div className="h-3 bg-slate-200 rounded w-2/3 mx-auto" />
      </div>
    </div>
  )

  if (loading) {
    return (
      <div className="w-full px-4 py-10">
        <div className="text-center mb-8">
          <div className="h-7 w-40 bg-slate-200 mx-auto rounded animate-pulse" />
        </div>

        <div className="flex gap-4 overflow-hidden">
          {Array.from({ length: 8 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      </div>
    )
  }

  if (!featuredProducts?.length) return null

  // Duplicate for seamless infinite scroll
  const loopItems = [...featuredProducts, ...featuredProducts]

  return (
    <div className="w-full py-10 bg-white">
      {/* Title */}
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-slate-900 tracking-tight">
          🌟 추천 상품
        </h2>
        <div className="w-16 h-0.5 bg-emerald-500 mx-auto mt-2 rounded-full" />
      </div>

      {/* Scroll Container */}
      <div
        ref={containerRef}
        className="overflow-hidden cursor-grab active:cursor-grabbing"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <div className="flex gap-4 px-4 w-max">
          {loopItems.map((product, index) => {
            const mainImage = product.urls?.[0]
            const isSoldOut = 
              product.soldout === 'soldout' || 
              product.soldout === true || 
              product.soldout === '품절'

            const price = product.price || (product as any).bestPrice || 0

            return (
              <div
                key={`${product.id}-${index}`}
                className="min-w-[180px] bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 group"
              >
                {/* Image Area */}
                <div className="relative h-[130px] w-full bg-slate-100">
                  {mainImage ? (
                    <Image
                      src={mainImage}
                      alt={product.product}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="h-full flex items-center justify-center text-slate-300">
                      <span className="text-4xl">🌱</span>
                    </div>
                  )}

                  {/* Badges */}
                  <div className="absolute top-2 left-2 flex flex-wrap gap-1">
                    {product.recommended && (
                      <Badge className="bg-yellow-500 text-white text-[10px] px-1.5 py-0">
                        추천
                      </Badge>
                    )}
                    {product.detail?.edible && (
                      <Badge className="bg-emerald-600 text-white text-[10px] px-1.5 py-0">
                        식용
                      </Badge>
                    )}
                    {product.detail?.fragrance && (
                      <Badge className="bg-purple-600 text-white text-[10px] px-1.5 py-0">
                        향기
                      </Badge>
                    )}
                  </div>

                  {/* Sold Out Overlay */}
                  {isSoldOut && (
                    <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                      <span className="text-white font-bold text-sm tracking-widest">품절</span>
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="p-3">
                  <p className="font-semibold text-sm line-clamp-2 min-h-[42px]">
                    {product.product}
                  </p>

                  <p className="text-xs text-slate-500 mt-1">
                    {product.size || '—'}
                  </p>

                  {/* Price */}
                  <div className="mt-2">
                    {isLoggedIn ? (
                      price > 0 ? (
                        <p className="font-bold text-emerald-600 text-base">
                          ₩{price.toLocaleString()}
                        </p>
                      ) : (
                        <p className="text-xs text-slate-400">가격 문의</p>
                      )
                    ) : (
                      <p className="text-xs text-slate-400">로그인 후 가격 확인</p>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2 mt-4">
                    {onAddToCart && (
                      <Button
                        size="sm"
                        className="flex-1 text-xs h-8"
                        onClick={() => onAddToCart(product)}
                        disabled={isSoldOut}
                      >
                        <ShoppingCart className="w-3.5 h-3.5 mr-1" />
                        담기
                      </Button>
                    )}

                    <Link href={`/description/${product.id}`} className="flex-1">
                      <Button 
                        size="sm" 
                        variant="outline" 
                        className="w-full h-8 text-xs"
                      >
                        상세보기
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}