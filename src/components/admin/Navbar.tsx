// components/admin/Navbar.tsx
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Menu, ChevronLeft, ChevronRight, LogOut } from "lucide-react";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";

type NavbarProps = {
  isCollapsed: boolean;
  onSidebarToggle: () => void;     // Main toggle for sidebar (used on mobile + desktop)
};

export default function Navbar({ isCollapsed, onSidebarToggle }: NavbarProps) {
  const [showDropdown, setShowDropdown] = useState(false);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      await fetch("/api/auth/logout", { method: "POST" });
      window.location.href = "/";
    } catch (err) {
      console.error("Logout failed", err);
    }
  };

  return (
    <header className="h-16 bg-white border-b shadow-sm flex items-center justify-between px-4 md:px-6">
      {/* Left Side */}
      <div className="flex items-center gap-4">
        {/* Mobile Menu Button */}
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={onSidebarToggle} 
          className="md:hidden"
        >
          <Menu className="h-6 w-6" />
        </Button>

        {/* Desktop Collapse Button */}
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={onSidebarToggle} 
          className="hidden md:flex"
        >
          {isCollapsed ? (
            <ChevronRight className="h-5 w-5" />
          ) : (
            <ChevronLeft className="h-5 w-5" />
          )}
        </Button>

        <h1 className="text-xl font-semibold text-slate-800">Admin Panel</h1>
      </div>

      {/* Right Side - User Menu */}
      <div className="relative">
        <Button
          variant="ghost"
          className="flex items-center gap-2 hover:bg-slate-100 rounded-full px-3 py-1.5"
          onClick={() => setShowDropdown(!showDropdown)}
        >
          <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-white font-medium">
            A
          </div>
          <span className="hidden md:inline font-medium text-slate-700">Admin</span>
        </Button>

        {showDropdown && (
          <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-xl border border-slate-200 z-50 py-1">
            <div className="px-4 py-3 border-b">
              <p className="text-sm font-medium">관리자</p>
              <p className="text-xs text-slate-500">admin@herbfive.com</p>
            </div>

            <button
              onClick={handleLogout}
              className="w-full px-4 py-2.5 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
            >
              <LogOut size={16} />
              로그아웃
            </button>
          </div>
        )}
      </div>
    </header>
  );
}