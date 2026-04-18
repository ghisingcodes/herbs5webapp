// app/api/shop/check-duplicate/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { getAdminDb } from '@/lib/firebase-admin'

export async function POST(req: NextRequest) {
  const { name } = await req.json()
  const db = getAdminDb()

  const snapshot = await db.collection("Users")
    .where("name", "==", name)
    .get()

  const isDuplicate = !snapshot.empty

  return NextResponse.json({ isDuplicate })
}