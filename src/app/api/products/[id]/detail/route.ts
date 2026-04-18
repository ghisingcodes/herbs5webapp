// app/api/products/[id]/detail/route.ts
import { NextResponse } from 'next/server';
import { getAdminDb } from '@/lib/firebase-admin';

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const db = getAdminDb();
    const { id } = await context.params;

    if (!id) {
      return NextResponse.json({ error: 'Invalid id' }, { status: 400 });
    }

    // 1. Get main product from Sangfum
    const productSnap = await db.collection('Sangfum').doc(id).get();

    if (!productSnap.exists) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    const productData = productSnap.data();
    const productName = productData?.product;

    // 2. Get detailed info from ProductDetail collection
    let detail = null;
    if (productName) {
      const detailSnap = await db
        .collection('ProductDetail')
        .where('product', '==', productName)
        .limit(1)
        .get();

      if (!detailSnap.empty) {
        detail = detailSnap.docs[0].data();
      }
    }

    return NextResponse.json({
      id,
      ...productData,
      detail,                    // merged botanical info
    });

  } catch (err) {
    console.error('[API /products/[id]/detail]', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}