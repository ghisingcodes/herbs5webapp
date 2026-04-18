// components/Profile/ProfileDropdown.tsx
'use client'

import Link from 'next/link'
import Image from 'next/image'
import { 
  User, 
  Edit3, 
  Building2, 
  LogOut, 
  ShieldCheck 
} from 'lucide-react'

interface ProfileDropdownProps {
  isOpen: boolean
  onClose: () => void
  user: any
  userType: string
  onLogout: () => void
  onEditNickname: () => void
  onEditShopName: () => void
}

export default function ProfileDropdown({
  isOpen,
  onClose,
  user,
  userType,
  onLogout,
  onEditNickname,
  onEditShopName
}: ProfileDropdownProps) {
  if (!isOpen || !user) return null

  const isAdmin = ["admin", "관리자"].includes(userType)

  return (
    <div className="absolute right-0 mt-3 w-72 bg-white rounded-2xl shadow-xl border border-slate-100 z-50 overflow-hidden ring-1 ring-black/5">
      
      {/* Profile Header */}
      <div className="p-5 border-b border-slate-50 bg-slate-50/50">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full overflow-hidden bg-emerald-100 flex items-center justify-center border border-emerald-200">
            {user.photoURL ? (
              <Image
                src={user.photoURL}
                alt="Profile"
                width={48}
                height={48}
                className="object-cover w-full h-full"
              />
            ) : (
              <span className="text-2xl text-emerald-700 font-bold">
                {(user.name || user.email || 'U').charAt(0).toUpperCase()}
              </span>
            )}
          </div>

          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-slate-900 truncate">
              {user.name || user.nickname || '사용자'}
            </p>
            <p className="text-xs text-slate-500 truncate mt-0.5">
              {user.email}
            </p>
            {userType && (
              <p className="text-[10px] text-emerald-600 font-medium mt-0.5">
                {userType === "상인" ? "상인" : userType}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Menu Items */}
      <div className="p-2">
        <Link 
          href="/estimate" 
          className="flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-slate-600 rounded-xl hover:bg-slate-50 hover:text-emerald-600 transition-colors"
        >
          <Edit3 className="w-5 h-5" />
          내 견적서 관리
        </Link>

        <button 
          onClick={onEditNickname} 
          className="w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-slate-600 rounded-xl hover:bg-slate-50 hover:text-emerald-600 transition-colors text-left"
        >
          <User className="w-5 h-5" />
          닉네임 변경
        </button>

        <button 
          onClick={onEditShopName} 
          className="w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-slate-600 rounded-xl hover:bg-slate-50 hover:text-emerald-600 transition-colors text-left"
        >
          <Building2 className="w-5 h-5" />
          {userType === "상인" ? "상호명" : "이름"} 변경
        </button>

        {/* Admin / Manager Dashboard Link */}
        {isAdmin && (
          <Link 
            href="/dashboard" 
            className="flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-emerald-700 bg-emerald-50 rounded-xl hover:bg-emerald-100 transition-colors"
          >
            <ShieldCheck className="w-5 h-5" />
            관리자 대시보드
          </Link>
        )}

        {/* Logout */}
        <button 
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-red-600 rounded-xl hover:bg-red-50 transition-colors mt-1"
        >
          <LogOut className="w-5 h-5" />
          로그아웃
        </button>
      </div>
    </div>
  )
}