// app/api/auth/signup/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { getAdminAuth, getAdminDb } from '@/lib/firebase-admin'

export async function POST(req: NextRequest) {
  try {
    const { email, password, name, nickname, userType = "개인", isExistingShopName } = await req.json()

    const auth = getAdminAuth()
    const db = getAdminDb()

    const userRecord = await auth.createUser({ email, password, displayName: name })

    await db.collection("Users").doc(userRecord.uid).set({
      name,
      email,
      nickname: nickname || null,
      userType,
      shopRequestStatus: isExistingShopName ? "pending" : null,
      createdAt: new Date()
    })

    return NextResponse.json({ success: true })
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "회원가입 실패" }, { status: 400 })
  }
}