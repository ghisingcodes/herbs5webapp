// src/app/(admin)/products/[id]/page.tsx
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";

import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Edit } from "lucide-react";

interface Product {
  id: string;
  product: string;
  price?: number;
  size?: string;
  recommended?: boolean;
  soldout?: boolean | string;
  createdAt?: Date;
  updatedAt?: Date;
  branch?: string;
  quantity?: number;
  userId?: string;
  urls?: string[]; 
}

export default function ProductDetailPage() {
  const { id } = useParams() as { id: string };
  const router = useRouter();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;

    const productRef = doc(db, "Sangfum", id);

    const unsubscribe = onSnapshot(productRef, (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data();

        const loadedProduct: Product = {
          id: id,
          product: typeof data.product === "string" ? data.product : "",
          branch: typeof data.branch === "string" ? data.branch : "",
          quantity: typeof data.quantity === "number" ? data.quantity : 0,
          price: typeof data.price === "number" ? data.price : undefined,
          size: typeof data.size === "string" ? data.size : undefined,
          recommended: Boolean(data.recommended),
          soldout: data.soldout === "selling" || Boolean(data.soldout),
          urls: Array.isArray(data.urls) ? data.urls : [],
          createdAt: data.createdAt
            ? (data.createdAt.seconds 
                ? new Date(data.createdAt.seconds * 1000)
                : typeof data.createdAt === "number"
                  ? new Date(data.createdAt)
                  : new Date(data.createdAt))
            : undefined,

          updatedAt: data.updatedAt
            ? (data.updatedAt.seconds 
                ? new Date(data.updatedAt.seconds * 1000)
                : typeof data.updatedAt === "number"
                  ? new Date(data.updatedAt)
                  : new Date(data.updatedAt))
            : undefined,

          userId: typeof data.userId === "string" ? data.userId : undefined,
        };

        setProduct(loadedProduct);
      } else {
        setError("상품을 찾을 수 없습니다.");
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600" />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4">
        <p className="text-red-600 text-xl">{error || "상품을 찾을 수 없습니다."}</p>
        <Button onClick={() => router.back()}>뒤로가기</Button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={() => router.back()}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            뒤로
          </Button>
          <h1 className="text-3xl font-bold">{product.product}</h1>
        </div>

        <Button onClick={() => router.push(`/admin/products/${id}/edit`)}>
          <Edit className="mr-2 h-4 w-4" />
          수정하기
        </Button>
      </div>

      <div className="grid md:grid-cols-2 gap-10">
        {/* Image Gallery */}
        <div>
          {product.urls && product.urls.length > 0 ? (
            <div className="relative aspect-square rounded-2xl overflow-hidden shadow-md bg-gray-100">
              <Image
                src={product.urls[0]}
                alt={product.product}
                fill
                className="object-cover"
                priority
              />
            </div>
          ) : (
            <div className="aspect-square bg-gray-100 rounded-2xl flex items-center justify-center">
              <p className="text-gray-400">이미지가 없습니다</p>
            </div>
          )}

          {product.urls && product.urls.length > 1 && (
            <div className="flex gap-3 mt-4 overflow-x-auto pb-2">
              {product.urls.map((url, index) => (
                <div
                  key={index}
                  className="flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 border-transparent hover:border-emerald-500 cursor-pointer"
                >
                  <Image src={url} alt="" width={80} height={80} className="object-cover" />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="space-y-6">
          <div>
            <h2 className="text-4xl font-bold text-slate-900">{product.product}</h2>
            {product.price !== undefined && (
              <p className="text-3xl text-emerald-600 font-semibold mt-2">
                ₩{product.price.toLocaleString()}
              </p>
            )}
          </div>

          <div className="flex gap-4">
            {product.recommended && (
              <span className="px-3 py-1 bg-yellow-100 text-yellow-700 text-sm rounded-full font-medium">추천 상품</span>
            )}
            {(product.soldout || product.soldout === "selling") && (
              <span className="px-3 py-1 bg-red-100 text-red-700 text-sm rounded-full font-medium">품절</span>
            )}
          </div>

          <div className="grid grid-cols-2 gap-x-8 gap-y-4 text-sm">
            <div>
              <span className="text-slate-500 block">사이즈</span>
              <p className="font-medium">{product.size || "미등록"}</p>
            </div>
            <div>
              <span className="text-slate-500 block">재고 수량</span>
              <p className="font-medium">{product.quantity}개</p>
            </div>
            <div>
              <span className="text-slate-500 block">지점</span>
              <p className="font-medium">{product.branch || "미등록"}</p>
            </div>
            <div>
              <span className="text-slate-500 block">등록일</span>
              <p className="font-medium">
                {product.createdAt ? product.createdAt.toLocaleDateString("ko-KR") : "미등록"}
              </p>
            </div>
            {product.updatedAt && (
              <div>
                <span className="text-slate-500 block">수정일</span>
                <p className="font-medium">
                  {product.updatedAt.toLocaleDateString("ko-KR")}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex gap-4 mt-12">
        <Button onClick={() => router.push(`/admin/products/${id}/edit`)} className="flex-1">
          상품 정보 수정
        </Button>
        <Button variant="outline" onClick={() => router.back()} className="flex-1">
          목록으로 돌아가기
        </Button>
      </div>
    </div>
  );
}