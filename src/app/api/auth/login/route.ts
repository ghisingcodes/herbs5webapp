// app/api/auth/login/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getAdminAuth, getAdminDb } from "@/lib/firebase-admin";
import { FieldValue } from "firebase-admin/firestore";

const SESSION_EXPIRE = 60 * 60 * 24 * 7; // 7 days in seconds

export async function POST(req: NextRequest) {
  try {
    const { idToken } = await req.json();

    if (!idToken) {
      return NextResponse.json({ error: "ID token is required" }, { status: 400 });
    }

    const decodedToken = await getAdminAuth().verifyIdToken(idToken);
    const uid = decodedToken.uid;

    const db = getAdminDb();
    const userRef = db.collection("Users").doc(uid);

    // Update lastLoginAt with server timestamp
    await userRef.set(
      {
        lastLoginAt: FieldValue.serverTimestamp(),
      },
      { merge: true }
    );

    const userDoc = await userRef.get();
    const userData = userDoc.exists ? userDoc.data() : {};

    const userType = userData?.userType || "user";

    const sessionCookie = await getAdminAuth().createSessionCookie(idToken, {
      expiresIn: SESSION_EXPIRE * 1000,
    });

    const res = NextResponse.json({
      success: true,
      uid,
      email: decodedToken.email,
      userType,
    });

    res.cookies.set("__session", sessionCookie, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: SESSION_EXPIRE,
      path: "/",
    });

    res.cookies.set("role", userType, {
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: SESSION_EXPIRE,
      path: "/",
    });

    return res;
  } catch (err: any) {
    console.error("[/api/auth/login]", err);
    return NextResponse.json({ error: "로그인 실패" }, { status: 401 });
  }
}