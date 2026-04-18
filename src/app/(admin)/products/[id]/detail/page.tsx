// src/app/(admin)/products/[id]/detail/page.tsx
"use client";

import React, { useEffect, useState } from 'react';
import { auth } from "@/lib/firebase";
import { onAuthStateChanged } from "firebase/auth";
import {
  Sun, CloudSun, Cloud, CloudRain, Droplets, Wind,
  Flower2, XCircle, ArrowLeft, Gauge,
  Snowflake, Utensils, Ban
} from "lucide-react";
import Link from 'next/link';
import Image from 'next/image';

// =========================
// Types
// =========================
interface SunlightInfo {
  label: string;
  Icon: React.ComponentType<any>;
  color: string;
  bg: string;
}

interface FeatureInfo {
  label: string;
  Icon: React.ComponentType<any>;
  color: string;
  bg: string;
}

// =========================
// Helpers
// =========================

const getSunlightInfo = (val: any): SunlightInfo | null => {
  if (!val) return null;
  const v = String(val).toLowerCase();

  if (v.includes("semi") || v.includes("partial")) {
    return { label: "반양지", Icon: CloudSun, color: "text-yellow-500", bg: "bg-yellow-50" };
  }
  if (v.includes("shade")) {
    return { label: "그늘", Icon: Cloud, color: "text-slate-500", bg: "bg-slate-50" };
  }
  if (v.includes("full")) {
    return { label: "직사광", Icon: Sun, color: "text-orange-500", bg: "bg-orange-50" };
  }

  return { label: String(val), Icon: Sun, color: "text-slate-400", bg: "bg-slate-50" };
};

const getWaterInfo = (val: any): FeatureInfo | null => {
  if (!val) return null;
  const v = String(val).toLowerCase();

  if (v.includes("daily")) {
    return { label: "매일", Icon: CloudRain, color: "text-blue-500", bg: "bg-blue-50" };
  }
  if (v.includes("bi")) {
    return { label: "격주", Icon: Droplets, color: "text-cyan-500", bg: "bg-cyan-50" };
  }
  if (v.includes("weekly")) {
    return { label: "주 1회", Icon: Wind, color: "text-teal-500", bg: "bg-teal-50" };
  }

  return { label: String(val), Icon: Droplets, color: "text-slate-400", bg: "bg-slate-50" };
};

const getFragranceInfo = (val: any): FeatureInfo | null => {
  if (val === true) return { label: "향 있음", Icon: Flower2, color: "text-pink-500", bg: "bg-pink-50" };
  if (val === false) return { label: "향 없음", Icon: XCircle, color: "text-slate-400", bg: "bg-slate-50" };
  return null;
};

const getDifficultyInfo = (val: any): FeatureInfo | null => {
  if (!val) return null;
  return { label: String(val), Icon: Gauge, color: "text-purple-500", bg: "bg-purple-50" };
};

const getWinteringInfo = (val: any): FeatureInfo | null => {
  if (!val) return null;
  return { label: String(val), Icon: Snowflake, color: "text-sky-600", bg: "bg-sky-50" };
};

const getEdibleInfo = (val: any): FeatureInfo | null => {
  if (val === true) return { label: "가능", Icon: Utensils, color: "text-lime-700", bg: "bg-lime-50" };
  if (val === false) return { label: "불가능", Icon: Ban, color: "text-slate-600", bg: "bg-slate-100" };
  return null;
};

// =========================
// Component
// =========================

export default function ProductDescriptionPage({
  params
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = React.use(params); // ✅ FIXED

  const [user, setUser] = useState<any>(null);
  const [product, setProduct] = useState<any>(null);
  const [detail, setDetail] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [mainImage, setMainImage] = useState("");

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, setUser);
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!id) return;

    const fetchData = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/products/${id}/detail`);
        const json = await res.json();

        if (json?.product) {
          setProduct(json.product);
          setDetail(json.detail || null);

          if (json.product.urls?.length > 0) {
            setMainImage(json.product.urls[0]);
          }
        } else {
          setProduct(null);
        }
      } catch (err) {
        console.error("Failed to fetch product:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin h-12 w-12 border-b-2 border-emerald-600 rounded-full"></div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <XCircle size={48} className="text-red-500" />
        <p className="text-xl">상품을 찾을 수 없습니다.</p>
        <Link href="/products" className="text-emerald-600 hover:underline">
          상품 목록으로 돌아가기
        </Link>
      </div>
    );
  }

  const sunInfo = getSunlightInfo(detail?.sunlight);
  const waterInfo = getWaterInfo(detail?.waterNeeds);
  const fragranceInfo = getFragranceInfo(detail?.fragrance);
  const difficultyInfo = getDifficultyInfo(detail?.difficulty);
  const winteringInfo = getWinteringInfo(detail?.wintering);
  const edibleInfo = getEdibleInfo(detail?.edible);

  return (
    <div className="max-w-6xl mx-auto p-6">

      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <Link href="/products">
          <ArrowLeft size={24} />
        </Link>
        <h1 className="text-3xl font-bold">{product.product}</h1>
      </div>

      <div className="grid md:grid-cols-2 gap-10">

        {/* Image */}
        <div>
          <div className="relative aspect-square rounded-2xl overflow-hidden bg-gray-100">
            <Image
              src={mainImage || "/placeholder.png"}
              alt={product.product || "Product image"} // ✅ FIXED
              fill
              className="object-cover"
            />
          </div>

          {product.urls?.length > 1 && (
            <div className="flex gap-3 mt-4 overflow-x-auto">
              {product.urls.map((url: string, i: number) => (
                <button key={i} onClick={() => setMainImage(url)}>
                  <Image
                    src={url}
                    alt={`Thumbnail ${i + 1} of ${product.product}`} // ✅ FIXED
                    width={80}
                    height={80}
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div className="space-y-6">
          <h2 className="text-3xl font-bold">{product.product}</h2>

          {user && typeof product.price === "number" && (
            <p className="text-2xl text-emerald-600 font-semibold">
              ₩{product.price.toLocaleString()}
            </p>
          )}

          <div className="grid grid-cols-2 gap-4">
            {sunInfo && <FeatureCard title="햇빛" info={sunInfo} />}
            {waterInfo && <FeatureCard title="물주기" info={waterInfo} />}
            {fragranceInfo && <FeatureCard title="향" info={fragranceInfo} />}
            {difficultyInfo && <FeatureCard title="난이도" info={difficultyInfo} />}
            {winteringInfo && <FeatureCard title="월동" info={winteringInfo} />}
            {edibleInfo && <FeatureCard title="식용" info={edibleInfo} />}
          </div>
        </div>

      </div>

      {/* Description */}
      <div className="mt-12">
        <h3 className="text-xl font-semibold mb-4">상세 설명</h3>
        <p className="text-slate-600">
          {detail?.description || "설명이 없습니다."}
        </p>
      </div>

    </div>
  );
}

// =========================
// Feature Card
// =========================
function FeatureCard({ title, info }: { title: string; info: any }) {
  const { Icon, color, bg, label } = info;

  return (
    <div className={`p-4 rounded-xl ${bg}`}>
      <div className="flex items-center gap-2">
        <Icon className={color} />
        <div>
          <p className="text-xs text-slate-500">{title}</p>
          <p className="font-semibold">{label}</p>
        </div>
      </div>
    </div>
  );
}