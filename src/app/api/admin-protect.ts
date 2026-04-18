// lib/api/admin-protect.ts
import { NextRequest, NextResponse } from "next/server";
import { getAdminAuth, getAdminDb } from "@/lib/firebase-admin";

type AllowedRoles = "admin" | "manager";

export async function protectAdminRoute(
  req: NextRequest,
  allowedRoles: AllowedRoles[] = ["admin"]
): Promise<{ user: any; error?: NextResponse }> {
  const authHeader = req.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return {
      user: null,
      error: NextResponse.json({ error: "인증 토큰이 필요합니다" }, { status: 401 }),
    };
  }

  const idToken = authHeader.split(" ")[1];

  try {
    const decoded = await getAdminAuth().verifyIdToken(idToken);
    const uid = decoded.uid;

    const db = getAdminDb();
    const userSnap = await db.collection("Users").doc(uid).get();

    if (!userSnap.exists) {
      return {
        user: null,
        error: NextResponse.json({ error: "사용자 정보를 찾을 수 없습니다" }, { status: 403 }),
      };
    }

    const userData = userSnap.data()!;
    const role = userData.role as string | undefined;

    if (!role || !allowedRoles.includes(role as AllowedRoles)) {
      return {
        user: null,
        error: NextResponse.json(
          { error: "해당 작업에 대한 권한이 없습니다" },
          { status: 403 }
        ),
      };
    }

    return { user: { uid, role, ...userData } };
  } catch (err: any) {
    console.error("[protectAdminRoute]", err);
    return {
      user: null,
      error: NextResponse.json(
        { error: "인증 실패", code: err.code },
        { status: 401 }
      ),
    };
  }
}