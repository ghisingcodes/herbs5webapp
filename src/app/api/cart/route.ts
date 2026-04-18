// app/api/cart/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { getAdminDb } from '@/lib/firebase-admin'

export async function POST(req: NextRequest) {
  const { userId, items } = await req.json()
  const db = getAdminDb()

  await db.collection("Cart").doc(userId).set({
    items,
    updatedAt: new Date()
  }, { merge: true })

  return NextResponse.json({ success: true })
}