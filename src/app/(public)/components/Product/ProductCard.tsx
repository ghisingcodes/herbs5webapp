// src/app/(public)/components/Product/ProductCard.tsx
'use client'

import Image from 'next/image'
import Link from 'next/link'
import { Star, StarOff, Ban, ShoppingCart } from 'lucide-react'
import { Product, ProductWithDetail, UserType } from '@/lib/types'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

interface ProductCardProps {
  product: ProductWithDetail
  user: any | null
  userType: UserType
  onToggleRecommended: (p: ProductWithDetail) => void
  onToggleSoldout: (p: ProductWithDetail) => void
  onAddToCart: (p: ProductWithDetail) => void
  onImageClick: (url: string) => void
}

export default function ProductCard({
  product,
  user,
  userType,
  onToggleRecommended,
  onToggleSoldout,
  onAddToCart,
  onImageClick
}: ProductCardProps) {

  const imageUrls = Array.isArray(product.urls) && product.urls.length > 0 
    ? product.urls 
    : []

  const mainImage = imageUrls[0]

  const isSoldOut = 
    product.soldout === 'soldout' || 
    product.soldout === true || 
    product.soldout === '품절'

  const price = product.price || (product as any).bestPrice

  return (
    <div
      onClick={() => window.location.href = `/description/${product.id}`}
      className="group bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden cursor-pointer flex flex-col h-full"
    >
      {/* Admin Controls */}
      {userType === 'admin' && (
        <div className="absolute top-3 left-3 z-30 flex gap-2">
          <button
            onClick={(e) => { 
              e.stopPropagation(); 
              onToggleRecommended(product) 
            }}
            className={`p-2 rounded-full shadow transition-all ${
              product.recommended 
                ? "bg-yellow-400 text-white" 
                : "bg-white/90 text-slate-400 hover:bg-white hover:text-yellow-500"
            }`}
          >
            {product.recommended ? <Star className="w-5 h-5 fill-current" /> : <StarOff className="w-5 h-5" />}
          </button>

          <button
            onClick={(e) => { 
              e.stopPropagation(); 
              onToggleSoldout(product) 
            }}
            className={`p-2 rounded-full shadow transition-all ${
              isSoldOut 
                ? "bg-red-500 text-white" 
                : "bg-white/90 text-slate-400 hover:bg-white hover:text-red-500"
            }`}
          >
            <Ban className={`w-5 h-5 ${isSoldOut ? "fill-current" : ""}`} />
          </button>
        </div>
      )}

      {/* Image Section */}
      <div className="relative h-56 sm:h-64 bg-slate-100 overflow-hidden">
        {mainImage ? (
          <Image
            src={mainImage}
            alt={product.product}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            onClick={(e) => { 
              e.stopPropagation(); 
              onImageClick(mainImage); 
            }}
          />
        ) : (
          <div className="h-full flex items-center justify-center text-slate-300">
            <span className="text-6xl">🌱</span>
          </div>
        )}

        {/* Badges */}
        <div className="absolute top-3 right-3 flex flex-col gap-1">
          {product.recommended && (
            <Badge className="bg-yellow-500 text-white text-xs px-2 py-0.5">추천</Badge>
          )}
          {product.detail?.edible && (
            <Badge className="bg-emerald-600 text-white text-xs px-2 py-0.5">식용</Badge>
          )}
          {product.detail?.fragrance && (
            <Badge className="bg-purple-600 text-white text-xs px-2 py-0.5">향기</Badge>
          )}
        </div>

        {/* Sold Out Overlay */}
        {isSoldOut && (
          <div className="absolute inset-0 bg-black/70 flex items-center justify-center">
            <div className="text-white font-bold text-2xl tracking-widest">품절</div>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 p-4 flex flex-col">

        <h3 className="font-semibold text-lg leading-tight line-clamp-2 text-slate-900 group-hover:text-emerald-700 transition-colors">
          {product.product}
        </h3>

        {product.size && (
          <p className="text-sm text-slate-500 mt-1">
            {product.size}
          </p>
        )}

        {/* Price */}
        <div className="mt-auto pt-3">
          {user && typeof price === 'number' && price > 0 ? (
            <p className="text-2xl font-bold text-emerald-600">
              ₩{price.toLocaleString()}
            </p>
          ) : user ? (
            <p className="text-sm text-slate-400">가격 문의</p>
          ) : (
            <p className="text-sm text-slate-400">로그인 후 가격 확인</p>
          )}
        </div>

        {/* Add to Cart Button */}
        {!isSoldOut && onAddToCart && (
          <Button
            onClick={(e) => { 
              e.stopPropagation(); 
              onAddToCart(product) 
            }}
            className="mt-4 w-full bg-emerald-600 hover:bg-emerald-700 text-white"
            size="sm"
          >
            <ShoppingCart className="w-4 h-4 mr-2" />
            장바구니 추가
          </Button>
        )}

        {isSoldOut && (
          <div className="mt-4 w-full py-2 text-center text-red-500 font-semibold text-sm border border-red-200 rounded-lg">
            현재 품절입니다
          </div>
        )}
      </div>
    </div>
  )
}