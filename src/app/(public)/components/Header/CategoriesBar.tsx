// components/Header/CategoriesBar.tsx
'use client'

interface CategoriesBarProps {
  userType: string
}

export default function CategoriesBar({ userType }: CategoriesBarProps) {
  return (
    <div className="hidden md:block border-t border-slate-100 bg-slate-50/50">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center h-11 gap-6 overflow-x-auto scrollbar-hide text-sm font-medium text-slate-600">
          {(userType === 'admin' || userType === '관리자') && (
            <a 
              href="/dashboard" 
              className="text-emerald-700 font-bold hover:text-emerald-800 transition-colors whitespace-nowrap"
            >
              관리자 대시보드
            </a>
          )}
          
          <a href="#featured" className="hover:text-emerald-600 transition-colors whitespace-nowrap">
            추천 상품
          </a>
          <a href="#catalog" className="hover:text-emerald-600 transition-colors whitespace-nowrap">
            전체 상품
          </a>
          <a href="/estimate" className="hover:text-emerald-600 transition-colors whitespace-nowrap">
            견적서 작성
          </a>
          <a href="/discussion" className="hover:text-emerald-600 transition-colors whitespace-nowrap">
            자유게시판
          </a>
          <a href="/herb-game" className="hover:text-emerald-600 transition-colors whitespace-nowrap">
            허브게임
          </a>
          <a 
            href="https://www.herbi.co.kr" 
            target="_blank" 
            rel="noopener noreferrer" 
            className="text-emerald-600 hover:text-emerald-700 transition-colors whitespace-nowrap"
          >
            생잎·식용꽃 주문 &rarr;
          </a>
        </div>
      </div>
    </div>
  )
}