// app/api/products/[id]/prices/route.ts
import { NextResponse } from 'next/server';
import { getAdminDb } from '@/lib/firebase-admin';

const SIZES = ["10cm", "15cm", "18cm", "21cm", "24cm", "30cm"];

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const db = getAdminDb();
    const { id } = await context.params;

    const productSnap = await db.collection('Sangfum').doc(id).get();
    if (!productSnap.exists) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    const product = productSnap.data();
    const productName = product?.product;

    if (!productName) {
      return NextResponse.json({ error: 'Product name not found' }, { status: 400 });
    }

    // ================= SALES - Highest Priority =================
    const salesSnap = await db.collection('Sales').get();

    const prices: Record<string, { price: number; source: string | null }> = {};

    SIZES.forEach(size => {
      prices[size] = { price: 0, source: null };
    });

    salesSnap.forEach(doc => {
      const data = doc.data();
      data.entries?.forEach((entry: any) => {
        if (entry.product === productName && SIZES.includes(entry.size)) {
          const size = entry.size;
          const price = Number(entry.price || 0);

          // Take the highest price from sales
          if (price > prices[size].price) {
            prices[size] = { price, source: 'sales' };
          }
        }
      });
    });

    // ================= FALLBACK: Price Collection =================
    const priceSnap = await db
      .collection('Price')
      .where('product', '==', productName)
      .get();

    priceSnap.forEach(doc => {
      const data = doc.data();
      const size = data.size;

      if (SIZES.includes(size) && prices[size].price === 0) {
        prices[size] = {
          price: Number(data['소비자가'] || data['소매(대)'] || 0),
          source: 'price'
        };
      }
    });

    // ================= BEST PRICE (first available) =================
    let bestPrice = 0;
    let bestSource: string | null = null;

    for (const size of SIZES) {
      if (prices[size].price > 0) {
        bestPrice = prices[size].price;
        bestSource = prices[size].source;
        break;
      }
    }

    return NextResponse.json({
      prices,
      bestPrice,
      bestSource,
    });

  } catch (err) {
    console.error('[API /products/[id]/prices]', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}