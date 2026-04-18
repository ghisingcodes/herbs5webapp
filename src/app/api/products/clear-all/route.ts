// app/api/products/clear-all/route.ts
import { NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebase-admin";

export async function DELETE() {
  try {
    const db = getAdminDb();

    // 🔴 Delete Sangfum
    const sangfumSnap = await db.collection("Sangfum").get();
    const sangfumDeletes = sangfumSnap.docs.map(doc => doc.ref.delete());
    await Promise.all(sangfumDeletes);

    // 🔴 Delete ProductDetail
    const detailSnap = await db.collection("ProductDetail").get();
    const detailDeletes = detailSnap.docs.map(doc => doc.ref.delete());
    await Promise.all(detailDeletes);

    return NextResponse.json({
      success: true,
      message: "All Sangfum & ProductDetail documents deleted"
    });

  } catch (error: any) {
    console.error(error);
    return NextResponse.json({
      success: false,
      error: error.message
    }, { status: 500 });
  }
}