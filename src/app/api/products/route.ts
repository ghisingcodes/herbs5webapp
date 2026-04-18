import { NextResponse } from 'next/server'
import { getAdminDb } from '@/lib/firebase-admin'

export async function GET() {
  try {
    const db = getAdminDb()

    const snap = await db.collection('Sangfum').get()

    const data = snap.docs.map((doc) => {
      const d = doc.data()

      return {
        id: doc.id,

        // normalize id field (you already have "id" inside doc sometimes)
        productId: d.id || doc.id,

        product: d.product,
        size: d.size,
        urls: d.urls || [],
        recommended: d.recommended || false,
        soldout: d.soldout || false,

        createdAt: d.createdAt || null,
        updatedAt: d.updatedAt || null,

        userId: d.userId || null
      }
    })

    return NextResponse.json(data)

  } catch (err) {
    console.error('[API /products]', err)
    return NextResponse.json([], { status: 500 })
  }
}