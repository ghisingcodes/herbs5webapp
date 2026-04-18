// src/app/(admin)/dashboard/page.tsx
"use client";

import { useEffect, useState, useMemo } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Product } from "@/lib/types";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
} from "recharts";

import {
  Users,
  Package,
  DollarSign,
  AlertCircle,
  TrendingUp,
  Leaf,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";

const COLORS = ["#10b981", "#ef4444", "#f59e0b", "#3b82f6"];

export default function DashboardPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  // Real-time products listener (only products needed for dashboard)
  useEffect(() => {
    const productsUnsub = onSnapshot(collection(db, "Sangfum"), (snap) => {
      const list: Product[] = snap.docs.map((docSnap) => {
        const val = docSnap.data();

        return {
          id: docSnap.id,
          product: val.product || "",
          price: val.price,
          size: val.size || "",
          recommended: !!val.recommended,
          soldout: val.soldout === true || 
                   val.soldout === "soldout" || 
                   val.soldout === "품절",
          urls: Array.isArray(val.urls) ? val.urls : [],
          createdAt: typeof val.createdAt === "number" 
            ? val.createdAt 
            : (val.createdAt?.seconds ? val.createdAt.seconds * 1000 : Date.now()),
          updatedAt: typeof val.updatedAt === "number" 
            ? val.updatedAt 
            : undefined,
          detail: val.detail || { product: val.product || "" },
        };
      });

      // Sort newest first
      list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
      setProducts(list);
      setLoading(false);
    });

    return () => productsUnsub();
  }, []);

  // ────── Stats ──────
  const totalProducts = products.length;
  const recommendedCount = products.filter((p) => p.recommended).length;
  const soldOutCount = products.filter((p) => !!p.soldout).length;

  // Total Inventory Value (price × 1 since we removed quantity)
  const totalInventoryValue = products.reduce((sum, p) => {
    return sum + (Number(p.price) || 0);
  }, 0);

  // Recent activity (last 7 days)
  const oneWeekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;

  const recentProducts = useMemo(() => {
    return products.filter((p) => {
      const createdTime = typeof p.createdAt === "number" ? p.createdAt : 0;
      return createdTime >= oneWeekAgo;
    });
  }, [products, oneWeekAgo]);

  // Daily registration trend for Area Chart (last 7 days)
  const dailyData = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const date = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
      const count = recentProducts.filter((p) => {
        const pDate = new Date(p.createdAt);
        return pDate.toDateString() === date.toDateString();
      }).length;

      return {
        day: date.toLocaleDateString("ko-KR", { weekday: "short" }),
        count,
      };
    }).reverse();
  }, [recentProducts]);

  // Product Status for Pie Chart
  const statusData = [
    { 
      name: "정상", 
      value: totalProducts - soldOutCount, 
      color: "#10b981" 
    },
    { 
      name: "품절", 
      value: soldOutCount, 
      color: "#ef4444" 
    },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[70vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8 p-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-4xl font-bold tracking-tight text-slate-900">대시보드</h1>
          <p className="text-slate-500 mt-1">
            허브다섯메 운영 현황 • {formatDistanceToNow(new Date(), { addSuffix: true })}
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">총 상품</CardTitle>
            <Package className="h-5 w-5 text-slate-400" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{totalProducts}</div>
            <p className="text-xs text-emerald-600 mt-1">
              {recommendedCount}개 추천 중
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">재고 가치</CardTitle>
            <DollarSign className="h-5 w-5 text-slate-400" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">₩{totalInventoryValue.toLocaleString()}</div>
            <p className="text-xs text-slate-500 mt-1">현재 상품 총 평가액</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">품절 상품</CardTitle>
            <AlertCircle className="h-5 w-5 text-rose-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-rose-600">{soldOutCount}</div>
            <p className="text-xs text-slate-500 mt-1">즉시 확인 필요</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">추천 상품</CardTitle>
            <Leaf className="h-5 w-5 text-emerald-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-emerald-700">{recommendedCount}</div>
            <p className="text-xs text-emerald-600 mt-1">현재 추천 등록</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-7">
        {/* Recent Additions Area Chart */}
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>최근 7일 신규 상품 등록</CardTitle>
            <CardDescription>일별 등록 추이</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={dailyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                  <YAxis />
                  <Tooltip />
                  <Area
                    type="natural"
                    dataKey="count"
                    stroke="#10b981"
                    fill="#10b981"
                    fillOpacity={0.25}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Status Pie Chart */}
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>상품 상태 분포</CardTitle>
            <CardDescription>정상 vs 품절</CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center pt-4">
            <div className="h-80 w-full max-w-[280px]">
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={65}
                    outerRadius={105}
                    dataKey="value"
                  >
                    {statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Action Cards */}
      <div className="grid gap-6 md:grid-cols-3">
        <Card className="bg-gradient-to-br from-emerald-50 to-teal-50 border-emerald-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Leaf className="text-emerald-600" />
              추천 상품
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold text-emerald-700">{recommendedCount}</div>
            <p className="text-sm text-emerald-600 mt-1">현재 추천 중인 상품</p>
            <Button className="mt-4 w-full" variant="outline" asChild>
              <a href="/products">추천 상품 관리</a>
            </Button>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-amber-50 to-orange-50 border-amber-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="text-amber-600" />
              품절 상품
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold text-amber-600">{soldOutCount}</div>
            <p className="text-sm text-amber-600 mt-1">즉시 조치 필요</p>
            <Button className="mt-4 w-full" variant="outline" asChild>
              <a href="/products">재고 확인하기</a>
            </Button>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="text-blue-600" />
              전체 상품
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold text-blue-700">{totalProducts}</div>
            <p className="text-sm text-blue-600 mt-1">등록된 총 상품 수</p>
            <Button className="mt-4 w-full" variant="outline" asChild>
              <a href="/products">상품 관리</a>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}