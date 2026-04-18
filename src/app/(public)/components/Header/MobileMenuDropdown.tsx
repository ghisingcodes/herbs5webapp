// components/Header/MobileMenuDropdown.tsx
'use client'

import { useState, useEffect } from 'react'

interface MobileMenuDropdownProps {
  isOpen: boolean
  onClose: () => void
  userType: '상인' | '개인' | 'admin' | '관리자'
}

export default function MobileMenuDropdown({ isOpen, onClose, userType }: MobileMenuDropdownProps) {
  // Close on outside click or ESC
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    if (isOpen) {
      document.addEventListener('keydown', handleEsc)
      return () => document.removeEventListener('keydown', handleEsc)
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  return (
    <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-slate-200 z-50 overflow-hidden transform origin-top-right transition-all animate-fade-in-down">
      <div className="py-2">
        {(userType === 'admin' || userType === '관리자') && (
          <a href="/dashboard" className="block px-4 py-3 text-emerald-700 bg-emerald-50 hover:bg-emerald-100 font-bold">
            관리자 대시보드
          </a>
        )}
        <a href="#featured" className="block px-4 py-3 text-slate-700 hover:bg-slate-50 hover:text-emerald-700 font-medium">
          추천 상품
        </a>
        <a href="#catalog" className="block px-4 py-3 text-slate-700 hover:bg-slate-50 hover:text-emerald-700 font-medium">
          전체 상품
        </a>
        <a href="/estimate" className="block px-4 py-3 text-slate-700 hover:bg-slate-50 hover:text-emerald-700 font-medium">
          견적서 작성
        </a>
        <a href="/discussion" className="block px-4 py-3 text-slate-700 hover:bg-slate-50 hover:text-emerald-700 font-medium">
          자유게시판
        </a>
        <a href="/herb-game" className="block px-4 py-3 text-slate-700 hover:bg-slate-50 hover:text-emerald-700 font-medium">
          허브게임
        </a>
        <a
          href="https://www.herbi.co.kr"
          target="_blank"
          rel="noopener noreferrer"
          className="block px-4 py-3 text-slate-700 hover:bg-slate-50 hover:text-emerald-700 font-medium"
        >
          생잎·식용꽃 주문
        </a>
      </div>
    </div>
  )
}