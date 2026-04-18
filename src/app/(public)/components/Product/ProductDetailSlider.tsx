'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import { Product, Detail, ProductWithDetail } from '@/lib/types'
import {
  Star,
  StarOff,
  ShoppingCart,
  AlertCircle,
  Sun,
  Flower2,
  Utensils,
  Gauge,
  Snowflake,
  Calendar,
  Clock,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

type Props = {
  products: ProductWithDetail[]
  isLoggedIn: boolean
  loading?: boolean
  onAddToCart?: (product: ProductWithDetail) => void
}

/* ---------------- HELPERS ---------------- */

function parseDate(val: any): Date | null {
  if (!val) return null
  if (val?._seconds) return new Date(val._seconds * 1000)
  if (val?.seconds) return new Date(val.seconds * 1000)
  const d = new Date(val)
  return isNaN(d.getTime()) ? null : d
}

function daysAgo(date: Date | null): number | null {
  if (!date) return null
  return Math.floor((Date.now() - date.getTime()) / (1000 * 60 * 60 * 24))
}

function shortDesc(text?: string): string {
  if (!text) return ''
  const words = text.split(' ')
  return words.length > 45 ? words.slice(0, 45).join(' ') + '...' : text
}

/* ---------------- FEATURE BOX ---------------- */

function Feature({ icon: Icon, label, value }: any) {
  const isEmpty = value === undefined || value === null || value === ''

  return (
    <div className={`flex items-center justify-between px-4 py-3 rounded-2xl border text-sm transition-all
      ${isEmpty ? 'bg-slate-50 text-slate-400 border-slate-100' : 'bg-white border-slate-200 hover:border-emerald-200'}`}>
      <div className="flex items-center gap-2.5">
        <Icon className="w-4 h-4 text-emerald-600" />
        <span className="font-medium">{label}</span>
      </div>
      <div className="font-semibold text-right">
        {isEmpty ? '—' : value === true ? '가능' : value}
      </div>
    </div>
  )
}

/* ---------------- PRICE BOX ---------------- */

function PriceBox({ size, price, source }: any) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-3 text-center hover:border-emerald-200 transition-all">
      <div className="text-xs text-slate-500 mb-1">{size}</div>
      <div className="font-bold text-lg text-emerald-600">
        {price && price > 0 ? `₩${price.toLocaleString()}` : '—'}
      </div>
      {source === 'sales' && (
        <div className="text-[10px] text-blue-600 mt-0.5">실거래가</div>
      )}
    </div>
  )
}

/* ---------------- MAIN COMPONENT ---------------- */

export default function ProductDetailSlider({
  products,
  isLoggedIn,
  loading = false,
  onAddToCart,
}: Props) {

  const [index, setIndex] = useState(0)
  const [imgIndex, setImgIndex] = useState(0)
  const [zoomStyle, setZoomStyle] = useState({})

  const product = products[index]
  const detail = product?.detail ?? ({} as Detail)
  const images = Array.isArray(product?.urls) ? product.urls : []
  const prices = (product as any)?.prices || {}

  const SIZES = ["10cm", "15cm", "18cm", "21cm", "24cm", "30cm"]

  // Reset image index when product changes
  useEffect(() => {
    setImgIndex(0)
  }, [index])

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 my-10">
        <div className="h-[520px] bg-slate-100 animate-pulse rounded-3xl" />
      </div>
    )
  }

  if (!product || products.length === 0) return null

  /* ---------------- ZOOM HANDLER ---------------- */
  const handleZoom = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * 100
    const y = ((e.clientY - rect.top) / rect.height) * 100

    setZoomStyle({
      transformOrigin: `${x}% ${y}%`,
      transform: 'scale(2.2)',
    })
  }

  const resetZoom = () => setZoomStyle({ transform: 'scale(1)', transformOrigin: 'center' })

  return (
    <div className="max-w-7xl mx-auto px-4 my-12">

      {/* Navigation */}
      <div className="flex justify-between items-center mb-4 text-sm font-medium">
        <button 
          onClick={() => setIndex(prev => prev === 0 ? products.length - 1 : prev - 1)}
          className="hover:text-emerald-600 transition-colors"
        >
          ← 이전 상품
        </button>
        <div className="text-slate-400">
          {index + 1} / {products.length}
        </div>
        <button 
          onClick={() => setIndex(prev => prev === products.length - 1 ? 0 : prev + 1)}
          className="hover:text-emerald-600 transition-colors"
        >
          다음 상품 →
        </button>
      </div>

      <div className="flex flex-col lg:flex-row gap-8 bg-white rounded-3xl border shadow-sm overflow-hidden">

        {/* LEFT: IMAGE SECTION */}
        <div className="lg:w-1/2 relative">
          <div
            className="relative h-[460px] lg:h-[520px] overflow-hidden bg-slate-50"
            onMouseMove={handleZoom}
            onMouseLeave={resetZoom}
          >
            {images[imgIndex] ? (
              <Image
                src={images[imgIndex]}
                alt={product.product}
                fill
                className="object-cover transition-all duration-300"
                style={zoomStyle}
                priority
              />
            ) : (
              <div className="h-full flex items-center justify-center text-slate-300">
                <AlertCircle className="w-16 h-16" />
              </div>
            )}
          </div>

          {/* Thumbnail Strip */}
          {images.length > 1 && (
            <div className="flex gap-3 p-4 overflow-x-auto bg-white border-t">
              {images.map((img: string, i: number) => (
                <button
                  key={i}
                  onClick={() => setImgIndex(i)}
                  className={`relative w-16 h-16 flex-shrink-0 rounded-xl overflow-hidden border-2 transition-all ${
                    i === imgIndex ? 'border-emerald-600 scale-105' : 'border-transparent'
                  }`}
                >
                  <Image src={img} alt="" fill className="object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* RIGHT: DETAILS */}
        <div className="lg:w-1/2 p-8 lg:p-10 flex flex-col">

          {/* Title + Recommended */}
          <div className="flex items-start justify-between">
            <h1 className="text-3xl font-bold text-slate-900 leading-tight">
              {product.product}
            </h1>
            {product.recommended && <Star className="w-8 h-8 text-yellow-400 mt-1" />}
          </div>

          {/* Size */}
          {product.size && (
            <p className="text-slate-500 mt-1">크기: {product.size}</p>
          )}

          {/* Dates */}
          <div className="mt-4 flex gap-6 text-xs text-slate-500">
            {parseDate(product.createdAt) && (
              <div>등록일: {parseDate(product.createdAt)?.toLocaleDateString()}</div>
            )}
            {parseDate(product.updatedAt || product.createdAt) && (
              <div>수정일: {parseDate(product.updatedAt || product.createdAt)?.toLocaleDateString()}</div>
            )}
          </div>

          {/* Botanical Features */}
          <div className="grid grid-cols-2 gap-3 mt-8">
            <Feature icon={Sun} label="햇빛" value={detail.sunlight} />
            <Feature icon={Flower2} label="향기" value={detail.fragrance} />
            <Feature icon={Utensils} label="식용" value={detail.edible} />
            <Feature icon={Gauge} label="난이도" value={detail.difficulty} />
            <Feature icon={Calendar} label="개화기" value={detail.floweringPeriod} />
            <Feature icon={Snowflake} label="월동" value={detail.wintering} />
          </div>

          {/* Description */}
          {detail.description && (
            <div className="mt-8 text-slate-600 leading-relaxed text-[15px]">
              {shortDesc(detail.description)}
            </div>
          )}

          {/* Prices */}
          <div className="mt-8">
            <p className="text-sm font-medium text-slate-500 mb-3">가격 정보</p>
            <div className="grid grid-cols-3 gap-3">
              {SIZES.map((size) => (
                <PriceBox
                  key={size}
                  size={size}
                  price={prices[size]?.price}
                  source={prices[size]?.source}
                />
              ))}
            </div>
          </div>

          {/* Add to Cart */}
          <div className="mt-auto pt-8">
            <Button
              onClick={() => onAddToCart?.(product)}
              className="w-full h-14 text-base font-semibold bg-emerald-600 hover:bg-emerald-700"
              disabled={!isLoggedIn}
            >
              <ShoppingCart className="w-5 h-5 mr-3" />
              {isLoggedIn ? '장바구니에 담기' : '로그인 후 이용 가능'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}