'use client'

import { useState, useEffect, useMemo } from 'react'
import { Product, ProductWithDetail } from '@/lib/types'

async function safeFetch(url: string) {
  try {
    const res = await fetch(url)
    if (!res.ok) return null
    return await res.json()
  } catch {
    return null
  }
}

const getTime = (v: any) => {
  if (!v) return 0
  if (v?._seconds) return v._seconds * 1000
  if (v?.seconds) return v.seconds * 1000
  return new Date(v).getTime() || 0
}

async function processInBatches<T, R>(
  items: T[],
  batchSize: number,
  fn: (item: T) => Promise<R>
): Promise<R[]> {
  const results: R[] = []

  for (let i = 0; i < items.length; i += batchSize) {
    const batch = items.slice(i, i + batchSize)
    const batchResults = await Promise.all(batch.map(fn))
    results.push(...batchResults)
  }

  return results
}

export function useProducts(shopName?: string | null) {
  const [loading, setLoading] = useState(true)
  const [allProducts, setAllProducts] = useState<ProductWithDetail[]>([])
  const [latestWithDetails, setLatestWithDetails] = useState<ProductWithDetail[]>([])

  useEffect(() => {
    let alive = true

    const load = async () => {
      try {
        setLoading(true)

        // ================= FETCH BASE =================
        const items: Product[] = await safeFetch('/api/products') || []
        if (!alive) return

        const sorted = [...items].sort(
          (a, b) => getTime(b.createdAt) - getTime(a.createdAt)
        )

        // ================= STEP 1: GET DETAIL (ONCE FOR ALL) =================
        const withDetail = await processInBatches(sorted, 6, async (p) => {
          const detailRes = await safeFetch(`/api/products/${p.id}/detail`)

          return {
            ...p,
            detail: detailRes?.detail || {},
            urls: detailRes?.urls || p.urls || [],
          }
        })

        if (!alive) return

        // ================= STEP 2: ADD PRICES ONLY TO LATEST =================
        const latest = withDetail.slice(0, 10)

        const latestFull = await processInBatches(latest, 4, async (p) => {
          const priceRes = await safeFetch(`/api/products/${p.id}/prices`)

          return {
            ...p,
            prices: priceRes?.prices || {},
            bestPrice: priceRes?.bestPrice || 0,
            bestSource: priceRes?.bestSource || null
          }
        })

        if (!alive) return

        // ================= FINAL STATE =================
        setAllProducts(withDetail)           // ✅ single source
        setLatestWithDetails(latestFull)     // ✅ enriched subset

      } finally {
        if (alive) setLoading(false)
      }
    }

    load()

    return () => {
      alive = false
    }
  }, [shopName])

  // ================= DERIVED STATE (MEMOIZED) =================
  const latelyUpdatedProducts = useMemo(
    () => allProducts.slice(0, 10),
    [allProducts]
  )

  const featuredProducts = useMemo(
    () => allProducts.filter(p => p.recommended || p.soldout === 'selling'),
    [allProducts]
  )

  const edibleProducts = useMemo(
    () => allProducts.filter(p => p.detail?.edible === true).slice(0, 5),
    [allProducts]
  )

  const fragranceProducts = useMemo(
    () =>
      allProducts
        .filter(
          p =>
            p.detail?.fragrance === true
        )
        .slice(0, 5),
    [allProducts]
  )

  return {
    products: allProducts,
    latestWithDetails,
    latelyUpdatedProducts,
    edibleProducts,
    fragranceProducts,
    featuredProducts,
    loading
  }
}