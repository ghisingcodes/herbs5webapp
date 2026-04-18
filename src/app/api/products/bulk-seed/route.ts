// app/api/products/bulk-seed/route.ts

import { NextRequest, NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebase-admin";

// ✅ FIXED constant name
const DEFAULT_USER_ID = "ohFaFFf6Q7NYlCNfpNhedQ5CIFs2";

/* =========================
   TYPES (aligned with frontend)
========================= */

interface Product {
  id: string;
  product: string;
  price?: number;
  size?: string;
  recommended?: boolean;
  soldout?: boolean;
  urls?: string[];
  createdAt?: number;
  updatedAt?: number;
}

interface ProductDetail {
  product: string;

  sunlight?: string;
  waterNeeds?: string;
  fragrance?: boolean | string;
  difficulty?: string;

  floweringPeriod?: string;
  wintering?: string;
  edible?: boolean;

  description?: string;

  createdAt?: Date;
  updatedAt?: Date;
}

interface BulkPayloadItem {
  product: Product;
  detail?: ProductDetail;
}

/* =========================
   HANDLER
========================= */

export async function POST(req: NextRequest) {
  // ✅ CORS
  if (req.method === "OPTIONS") {
    return NextResponse.json(
      {},
      {
        status: 204,
        headers: corsHeaders(),
      }
    );
  }

  try {
    const db = getAdminDb();
    const data: BulkPayloadItem[] = await req.json();

    if (!Array.isArray(data)) {
      return NextResponse.json(
        { success: false, error: "Expected array of products" },
        { status: 400, headers: corsHeaders() }
      );
    }

    const now = Date.now();
    const batch = db.batch();

    let processed = 0;

    for (const item of data) {
      const { product, detail } = item;

      if (!product?.id || !product?.product) continue;

      /* =========================
         PRODUCT DOC
      ========================= */
      const productRef = db.collection("Sangfum").doc(product.id);

      const productDoc: Product & {
        userId: string;
        createdAt: number;
        updatedAt: number;
      } = {
        ...product,
        userId: DEFAULT_USER_ID,
        createdAt: product.createdAt ?? now,
        updatedAt: product.updatedAt ?? now,
        soldout: product.soldout ?? false,
      };

      batch.set(productRef, productDoc, { merge: true });

      /* =========================
         DETAIL DOC
      ========================= */
      if (detail) {
        const detailRef = db.collection("ProductDetail").doc(product.id);

        const detailDoc = {
          ...detail,
          product: product.product, // reference
          submittedBy: DEFAULT_USER_ID,
          updatedBy: DEFAULT_USER_ID,
          createdAt: detail.createdAt ?? new Date(),
          updatedAt: detail.updatedAt ?? new Date(),
        };

        batch.set(detailRef, detailDoc, { merge: true });
      }

      processed++;
    }

    // ✅ Commit batch (fast + atomic-ish)
    await batch.commit();

    return NextResponse.json(
      {
        success: true,
        message: `${processed} products inserted/updated successfully`,
      },
      { headers: corsHeaders() }
    );
  } catch (error: any) {
    console.error("Bulk insert error:", error);

    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500, headers: corsHeaders() }
    );
  }
}

/* =========================
   CORS HELPER
========================= */

function corsHeaders() {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  };
}