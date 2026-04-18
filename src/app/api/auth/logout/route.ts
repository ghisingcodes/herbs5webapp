// app/api/auth/logout/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebase-admin";
import { FieldValue } from "firebase-admin/firestore";

export async function POST(req: NextRequest) {
  try {
    const { uid } = await req.json().catch(() => ({}));

    if (uid) {
      const db = getAdminDb();
      await db.collection("Users").doc(uid).set({
        lastLogoutAt: FieldValue.serverTimestamp(),
      }, { merge: true });
    }

    const res = NextResponse.json({ success: true });

    res.cookies.set("__session", "", { maxAge: 0, path: "/" });
    res.cookies.set("role", "", { maxAge: 0, path: "/" });

    return res;
  } catch (err) {
    console.error(err);
    const res = NextResponse.json({ success: true });
    res.cookies.set("__session", "", { maxAge: 0, path: "/" });
    res.cookies.set("role", "", { maxAge: 0, path: "/" });
    return res;
  }
}