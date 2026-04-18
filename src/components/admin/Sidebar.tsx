"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  LayoutDashboard,
  Users,
  Package,
  ShoppingBag,
  Settings,
  LogOut,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface SidebarProps {
  isOpen: boolean;
  role?: string | null;
  toggleSidebar: () => void; 
}

export default function Sidebar({ isOpen, role, toggleSidebar  }: SidebarProps) {

  const handleLogout = async () => {
    try {
      // Call server logout to update lastLogoutAt
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });

      // Redirect to home page
      window.location.replace("/");
    } catch (err) {
      console.error("Logout failed:", err);
      alert("로그아웃 중 오류가 발생했습니다.");
      window.location.replace("/"); // fallback
    }
  };

  return (
    <aside
      className={cn(
        "bg-slate-900 text-white transition-all duration-300 h-full relative flex flex-col",
        isOpen ? "w-64" : "w-20"
      )}
    >
      {/* Logo / Brand - Clickable to Home */}
      <div className="p-4 border-b border-slate-800">
        <Link 
          href="/"
          className="flex items-center gap-3 hover:opacity-90 transition-opacity"
        >
          {isOpen ? (
            <span className="text-xl font-bold tracking-tight">Admin Panel</span>
          ) : (
            <span className="text-2xl font-bold">A</span>
          )}
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 mt-6 px-3 space-y-1 overflow-y-auto">
        {/* Dashboard - Common */}
        <Link
          href="/dashboard"
          className={cn(
            "flex items-center gap-3 p-3 rounded-lg transition-colors hover:bg-slate-800/70",
            !isOpen && "justify-center"
          )}
        >
          <LayoutDashboard className="h-5 w-5 flex-shrink-0" />
          {isOpen && <span>Dashboard</span>}
        </Link>

        {/* Products - Admin & Manager */}
        {(role === "admin" || role === "manager") && (
          <Link
            href="/products"
            className={cn(
              "flex items-center gap-3 p-3 rounded-lg transition-colors hover:bg-slate-800/70",
              !isOpen && "justify-center"
            )}
          >
            <Package className="h-5 w-5 flex-shrink-0" />
            {isOpen && <span>Products</span>}
          </Link>
        )}

        {/* Admin Only Links */}
        {role === "admin" && (
          <>
            <Link
              href="/users"
              className={cn(
                "flex items-center gap-3 p-3 rounded-lg transition-colors hover:bg-slate-800/70",
                !isOpen && "justify-center"
              )}
            >
              <Users className="h-5 w-5 flex-shrink-0" />
              {isOpen && <span>Users</span>}
            </Link>

            <Link
              href="/orders"
              className={cn(
                "flex items-center gap-3 p-3 rounded-lg transition-colors hover:bg-slate-800/70",
                !isOpen && "justify-center"
              )}
            >
              <ShoppingBag className="h-5 w-5 flex-shrink-0" />
              {isOpen && <span>Orders</span>}
            </Link>

            <Link
              href="/settings"
              className={cn(
                "flex items-center gap-3 p-3 rounded-lg transition-colors hover:bg-slate-800/70",
                !isOpen && "justify-center"
              )}
            >
              <Settings className="h-5 w-5 flex-shrink-0" />
              {isOpen && <span>Settings</span>}
            </Link>
          </>
        )}
      </nav>

      {/* Logout Button */}
      <div className="p-4 border-t border-slate-800 mt-auto">
        <Button
          variant="ghost"
          className={cn(
            "w-full justify-start text-red-400 hover:text-red-300 hover:bg-red-950/30 transition-colors",
            !isOpen && "justify-center px-0"
          )}
          onClick={handleLogout}
        >
          <LogOut className="h-5 w-5 flex-shrink-0 mr-3" />
          {isOpen && <span>Logout</span>}
        </Button>
      </div>
    </aside>
  );
}