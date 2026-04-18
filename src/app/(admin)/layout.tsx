// src/app/(admin)/layout.tsx
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "@/components/admin/Sidebar";
import Navbar from "@/components/admin/Navbar";
import { cn } from "@/lib/utils";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [role, setRole] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    const checkAuth = async () => {
      try {
        const res = await fetch("/api/auth/me", {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        });

        if (!res.ok) {
          console.warn("Not authenticated → redirecting to home");
          window.location.href = "/";
          return;
        }

        const data = await res.json();

        if (!data?.userType || !["admin", "관리자"].includes(data.userType)) {
          if (mounted) router.replace("/");
          return;
        }

        if (mounted) setRole(data.userType);
      } catch (err: any) {
        console.error("Admin auth check failed:", err);
        if (mounted) {
          setError("인증에 실패했습니다. 다시 로그인해주세요.");
          setTimeout(() => router.replace("/"), 1500);
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    checkAuth();

    return () => { mounted = false; };
  }, [router]);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-slate-600">관리자 권한 확인 중...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50">
        <div className="text-center max-w-md px-6">
          <h2 className="text-2xl font-bold text-red-600 mb-4">접근 거부</h2>
          <p className="text-slate-700 mb-6">{error}</p>
          <p className="text-sm text-slate-500">잠시 후 메인 화면으로 이동합니다...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      <Sidebar 
        isOpen={sidebarOpen} 
        toggleSidebar={() => setSidebarOpen(!sidebarOpen)} 
        role={role} 
      />

      <div className="flex flex-1 flex-col overflow-hidden">
        <Navbar 
          isCollapsed={!sidebarOpen}
          onSidebarToggle={() => setSidebarOpen(!sidebarOpen)}   // ← Correct prop name
        />

        <main className={cn(
          "flex-1 overflow-y-auto p-4 md:p-6 transition-all duration-300",
          sidebarOpen ? "md:ml-0" : "md:ml-[-280px]"
        )}>
          {children}
        </main>
      </div>
    </div>
  );
}