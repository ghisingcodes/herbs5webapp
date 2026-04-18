import { NextResponse } from 'next/server'
import { getAdminDb } from '@/lib/firebase-admin'

// helper: extract fields from doc
const extractFields = (doc: FirebaseFirestore.DocumentData) => {
  const fields: string[] = []

  Object.keys(doc || {}).forEach(key => {
    fields.push(key)
  })

  return fields
}

// helper: scan collection
async function scanCollection(db: any, name: string) {
  try {
    const snap = await db.collection(name).limit(50).get()

    let fieldSet = new Set<string>()
    let count = snap.size

    snap.forEach((doc: any) => {
      const data = doc.data()
      Object.keys(data || {}).forEach(k => fieldSet.add(k))
    })

    return {
      collection: name,
      fields: Array.from(fieldSet).sort(),
      count
    }
  } catch (err) {
    return {
      collection: name,
      fields: [],
      count: 0,
      error: 'collection not found or access denied'
    }
  }
}

export async function GET() {
  try {
    const db = getAdminDb()

    // ================= ALL COLLECTIONS =================
    const [product, productDetail, sales, users, price, shopDetails] =
      await Promise.all([
        scanCollection(db, 'Sangfum'),        // Product collection
        scanCollection(db, 'ProductDetail'),
        scanCollection(db, 'Sales'),
        scanCollection(db, 'Users'),
        scanCollection(db, 'Price'),
        scanCollection(db, 'shopDetails'),
      ])

    // ================= RESPONSE =================
    return NextResponse.json({
      collections: [
        {
          collection: 'Sangfum',
          description: 'Main product collection',
          fields: product.fields,
          count: product.count
        },
        {
          collection: 'ProductDetail',
          description: 'Product metadata & botanical details',
          fields: productDetail.fields,
          count: productDetail.count
        },
        {
          collection: 'Sales',
          description: 'Transaction records (highest price priority source)',
          fields: sales.fields,
          count: sales.count
        },
        {
          collection: 'Users',
          description: 'User accounts',
          fields: users.fields,
          count: users.count
        },
        {
          collection: 'Price',
          description: 'Base pricing per product/size',
          fields: price.fields,
          count: price.count
        },
        {
          collection: 'shopDetails',
          description: 'Vendor/shop pricing rules (도매/소매/소비자가)',
          fields: shopDetails.fields,
          count: shopDetails.count
        }
      ]
    })

  } catch (err) {
    console.error('schema error:', err)

    return NextResponse.json(
      { error: 'failed to load schemas' },
      { status: 500 }
    )
  }
}