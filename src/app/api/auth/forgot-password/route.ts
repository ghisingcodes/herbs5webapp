// app/api/auth/forgot-password/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getAdminAuth } from "@/lib/firebase-admin";

export async function POST(req: NextRequest) {
  try {
    const { email } = await req.json();

    if (!email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }

    await getAdminAuth().generatePasswordResetLink(email, {
      // You can customize continue URL, handleCodeInApp etc.
      url: `${process.env.NEXT_PUBLIC_BASE_URL}/reset-password`,
    });

    // Note: Client usually calls sendPasswordResetEmail() directly
    // But if you want server-side → you can send email yourself using nodemailer etc.

    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error("[forgot-password]", err);
    return NextResponse.json(
      { error: "비밀번호 재설정 요청 실패" },
      { status: 500 }
    );
  }
}