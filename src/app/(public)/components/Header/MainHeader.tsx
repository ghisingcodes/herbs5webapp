// src/app/(public)/components/Header/MainHeader.tsx
'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import SearchBar from './SearchBar'
import MobileMenuDropdown from './MobileMenuDropdown'
import ProfileDropdown from '../Profile/ProfileDropdown'
import { ShoppingCart, Home, Leaf } from 'lucide-react'

/** Define the allowed user types once */
export type UserType = "admin" | "개인" | "상인" | "관리자";

interface MainHeaderProps {
  search: string
  setSearch: (v: string) => void
  user: any | null
  cartItemCount: number
  onOpenCart: () => void
  onOpenLogin: () => void
  onOpenSignup: () => void
  onLogout: () => void
  userType: UserType          // ← Changed from string to UserType
}

export default function MainHeader({
  search,
  setSearch,
  user,
  cartItemCount,
  onOpenCart,
  onOpenLogin,
  onOpenSignup,
  onLogout,
  userType
}: MainHeaderProps) {
  const [showMobileMenu, setShowMobileMenu] = useState(false)
  const [showProfileDropdown, setShowProfileDropdown] = useState(false)

  const pathname = usePathname()

  const isHome = pathname === '/'
  const isShop = pathname === '/shop'

  return (
    <header className="bg-white sticky top-0 z-40 shadow-sm border-b border-slate-100">
      <div className="max-w-7xl mx-auto px-4 md:px-6 h-16 md:h-20 flex items-center justify-between gap-4">
        
        {/* Logo */}
        <div 
          className="flex-shrink-0 cursor-pointer" 
          onClick={() => window.location.href = '/'}
        >
          <Image src="/logo.gif" alt="허브다섯메 로고" width={100} height={100} className="object-contain" />
        </div>

        {/* Desktop Search */}
        <div className="hidden md:flex flex-1 max-w-xl mx-auto">
          <SearchBar search={search} setSearch={setSearch} />
        </div>

        {/* Navigation Links */}
        <div className="hidden md:flex items-center gap-8 text-sm font-semibold text-slate-700">
          <Link 
            href="/" 
            className={`flex items-center gap-1.5 transition-colors text-[18px] hover:text-emerald-600 ${isHome ? 'text-emerald-600' : ''}`}
          >
            <Home className="w-4 h-4" />
            홈
          </Link>
          
          <Link 
            href="/shop" 
            className={`flex items-center text-[18px] gap-1.5 transition-colors hover:text-emerald-600 ${isShop ? 'text-emerald-600' : ''}`}
          >
            <Leaf className="w-4 h-4 text-emerald-600" />
            상품
          </Link>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3 md:gap-4">
          
          {/* Mobile Hamburger */}
          <div className="md:hidden relative">
            <button
              onClick={() => setShowMobileMenu(!showMobileMenu)}
              className="p-2 text-slate-600 hover:bg-slate-100 rounded-full"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>

            {showMobileMenu && (
              <MobileMenuDropdown
                isOpen={showMobileMenu}
                onClose={() => setShowMobileMenu(false)}
                userType={userType}        // Now correctly typed
              />
            )}
          </div>

          {/* Cart Button */}
          <button
            onClick={onOpenCart}
            className="relative p-2.5 text-slate-600 hover:text-emerald-600 hover:bg-emerald-50 rounded-full transition-colors"
          >
            <ShoppingCart className="w-6 h-6" />
            {cartItemCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold h-5 w-5 rounded-full flex items-center justify-center ring-2 ring-white">
                {cartItemCount}
              </span>
            )}
          </button>

          {/* Profile / Auth */}
          {user ? (
            <div className="relative">
              <button
                onClick={() => setShowProfileDropdown(!showProfileDropdown)}
                className="flex items-center justify-center w-10 h-10 bg-slate-800 text-white rounded-full hover:bg-slate-900 ring-2 ring-transparent hover:ring-emerald-200 transition-all overflow-hidden"
              >
                {user.photoURL ? (
                  <Image 
                    src={user.photoURL} 
                    alt="Profile" 
                    width={40} 
                    height={40} 
                    className="object-cover rounded-full" 
                  />
                ) : (
                  <span className="text-sm font-bold">
                    {(user.name || user.email || 'U').charAt(0).toUpperCase()}
                  </span>
                )}
              </button>

              {showProfileDropdown && (
                <ProfileDropdown
                  isOpen={showProfileDropdown}
                  onClose={() => setShowProfileDropdown(false)}
                  user={user}
                  userType={userType}        // Now correctly typed
                  onLogout={onLogout}
                  onEditNickname={() => {}}
                  onEditShopName={() => {}}
                />
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={onOpenLogin}
                className="hidden sm:block text-slate-600 hover:text-emerald-700 font-medium text-sm px-3 py-2"
              >
                로그인
              </button>
              <button
                onClick={onOpenSignup}
                className="px-4 py-2 bg-slate-900 text-white text-sm font-medium rounded-full hover:bg-slate-800 transition-colors"
              >
                회원가입
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Search */}
      <div className="md:hidden px-4 pb-4">
        <SearchBar search={search} setSearch={setSearch} />
      </div>
    </header>
  )
}