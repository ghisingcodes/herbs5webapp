// app/api/auth/me/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getAdminAuth, getAdminDb } from "@/lib/firebase-admin";

export async function GET(req: NextRequest) {
  const sessionCookie = req.cookies.get("__session")?.value;

  if (!sessionCookie) {
    return NextResponse.json({ error: "인증 정보가 없습니다" }, { status: 401 });
  }

  try {
    // Verify session cookie (NOT ID token)
    const decodedClaims = await getAdminAuth().verifySessionCookie(sessionCookie, true);

    const db = getAdminDb();
    const userDoc = await db.collection("Users").doc(decodedClaims.uid).get();

    if (!userDoc.exists) {
      return NextResponse.json({ error: "사용자 정보를 찾을 수 없습니다" }, { status: 403 });
    }

    const userData = userDoc.data()!;

    return NextResponse.json({
      uid: decodedClaims.uid,
      email: decodedClaims.email,
      name: userData.name || null,
      nickname: userData.nickname || null,
      userType: userData.userType || "user",     // ← This is what your layout checks
      role: userData.role || userData.userType,  // fallback
    });
  } catch (err: any) {
    console.error("[/api/auth/me]", err);
    return NextResponse.json({ error: "인증이 만료되었습니다" }, { status: 401 });
  }
}