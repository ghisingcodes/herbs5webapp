// app/shop/page.tsx
'use client'

import { useState, useMemo, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useProducts } from '@/lib/hooks/useProducts'

// Header Components
import TopBar from '../components/Header/TopBar'
import MainHeader from '../components/Header/MainHeader'
import CategoriesBar from '../components/Header/CategoriesBar'
import Footer from '../components/Footer'  
import SizeFilterBar from '../components/Header/SizeFilterBar'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Slider } from '@/components/ui/slider'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ShoppingCart, Eye, Mail, Phone, MapPin , ChevronsLeft, ChevronLeft, ChevronRight, ChevronsRight} from 'lucide-react'
import { useAuth } from '@/lib/hooks/useAuth'
import { useCart } from '@/lib/hooks/useCart'
import { Product } from "@/lib/types"

const SIZE_OPTIONS = ["전체", "10cm", "15cm", "18cm", "21cm", "24cm", "30cm", "특대"]
const ITEMS_PER_PAGE = 20

export default function ShopPage() {
  const {user, userType, logout} = useAuth()
  const { products, loading } = useProducts()
  const {cartItems, addToCart, updateQuantity, removeItem, clearCart} = useCart()

  const [showLogin, setShowLogin] = useState(false)
  const [showSignup, setShowSignup] = useState(false)
  const [showForgotPassword, setShowForgotPassword] = useState(false)
  const [showSignupConfirm, setShowSignupConfirm] = useState(false)
  const [showCart, setShowCart] = useState(false)
  const [showOrderForm, setShowOrderForm] = useState(false)

  const [pendingSignup, setPendingSignup] = useState<any>(null)
  const [selectedOnlyForOrder, setSelectedOnlyForOrder] = useState(false)

  const [showSuccess, setShowSuccess] = useState(false)
  const [successMessage, setSuccessMessage] = useState("")

  const [selectedSize, setSelectedSize] = useState(0)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')
  const [priceRange, setPriceRange] = useState([0, 100000])
  const [sort, setSort] = useState('newest')
  const [favorites, setFavorites] = useState<string[]>([])

  const [currentPage, setCurrentPage] = useState(1)

  const showSuccessToast = (msg: string) => {
    setSuccessMessage(msg)
    setShowSuccess(true)
    setTimeout(() => setShowSuccess(false), 3000)
  }

  // Admin Actions
  const toggleRecommended = (product: Product) => {
    if (!["admin", "관리자"].includes(userType)) {
      alert("관리자만 가능합니다.")
      return
    }
    console.log("Toggle recommended for:", product.id)
  }

  const toggleSoldout = (product: Product) => {
    if (!["admin", "관리자"].includes(userType)) {
      alert("관리자만 가능합니다.")
      return
    }
    console.log("Toggle soldout for:", product.id)
  }

  // Order Handlers
  const handleSubmitOrder = (selectedOnly: boolean) => {
    setSelectedOnlyForOrder(selectedOnly)
    setShowOrderForm(true)
    setShowCart(false)
  }

  const handleOrderFormSubmit = (formData: any) => {
    console.log("Order submitted:", formData)
    showSuccessToast("주문이 접수되었습니다!")
    setShowOrderForm(false)
    if (!selectedOnlyForOrder) clearCart()
  }

  const handleLoginSuccess = () => {
    showSuccessToast("로그인 성공!")
    setShowLogin(false)
  }

  const handleLogout = async () => {
    try {
      await logout()
      await fetch("/api/auth/logout", { method: "POST" })
      showSuccessToast("로그아웃 되었습니다.")
    } catch (err) {
      console.error(err)
      alert("로그아웃 실패")
    }
  }

  // Debounced search
  const [debouncedSearch, setDebouncedSearch] = useState(search)
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300)
    return () => clearTimeout(timer)
  }, [search])

  const categories = useMemo(() => {
    const cats = Array.from(new Set(products.map(p => p.product.split(' ')[0] || '기타')))
    return ['all', ...cats]
  }, [products])


  const filteredProducts = useMemo(() => {
    let list = [...products]

    if (debouncedSearch) {
      list = list.filter(p => p.product.toLowerCase().includes(debouncedSearch.toLowerCase()))
    }
`1`
    if (selectedSize !== 0) {
      const target = SIZE_OPTIONS[selectedSize].replace(/\s+/g, "").toLowerCase()
      list = list.filter(p => p.size?.replace(/\s+/g, "").toLowerCase() === target)
    }

    if (category !== 'all') {
      list = list.filter(p => p.product.toLowerCase().includes(category.toLowerCase()))
    }

    list = list.filter(p => {
      const price = p.price || 0
      return price >= priceRange[0] && price <= priceRange[1]
    })

    switch (sort) {
      case 'name-asc': list.sort((a, b) => a.product.localeCompare(b.product)); break
      case 'name-desc': list.sort((a, b) => b.product.localeCompare(a.product)); break
      case 'price-asc': list.sort((a, b) => (a.price || 0) - (b.price || 0)); break
      case 'price-desc': list.sort((a, b) => (b.price || 0) - (a.price || 0)); break
      case 'newest':
      default:
        list.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())
    }

    return list
  }, [products,selectedSize, debouncedSearch, category, priceRange, sort])

  const totalPages = Math.ceil(filteredProducts.length / ITEMS_PER_PAGE)
  const paginatedProducts = filteredProducts.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  )

  useEffect(() => setCurrentPage(1), [debouncedSearch, category, priceRange, sort])

  const toggleFavorite = (id: string) => {
    setFavorites(prev => prev.includes(id) ? prev.filter(f => f !== id) : [...prev, id])
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header Section */}
      <TopBar />
      <MainHeader
        search={search}
        setSearch={setSearch}
        user={user}
        cartItemCount={cartItems.length}
        onOpenCart={() => setShowCart(true)}
        onOpenLogin={() => setShowLogin(true)}
        onOpenSignup={() => setShowSignup(true)}
        onLogout={handleLogout}
        userType={userType}
      />
      <SizeFilterBar selectedSize={selectedSize} setSelectedSize={setSelectedSize} />
      <CategoriesBar userType="개인" />

      <div className="max-w-[98%] mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-[15%_1fr_20%] gap-8">

          {/* LEFT FILTER - 15% */}
          <aside className="lg:block">
            <Card className="sticky top-24">
              <CardContent className="p-6 space-y-6">
                <h3 className="font-semibold text-lg mb-4">필터</h3>

                <Input
                  placeholder="허브 검색..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />

                <div>
                  <label className="text-sm font-medium mb-2 block">카테고리</label>
                  <Select value={category} onValueChange={setCategory}>
                    <SelectTrigger>
                      <SelectValue placeholder="전체" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">전체</SelectItem>
                      {categories.slice(1).map(cat => (
                        <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <div className="flex justify-between text-sm mb-3">
                    <span>가격 범위</span>
                    <span>₩{priceRange[0].toLocaleString()} ~ ₩{priceRange[1].toLocaleString()}</span>
                  </div>
                  <Slider
                    value={priceRange}
                    onValueChange={setPriceRange}
                    max={100000}
                    step={5000}
                  />
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">정렬</label>
                  <Select value={sort} onValueChange={setSort}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="newest">최신순</SelectItem>
                      <SelectItem value="name-asc">이름 오름차순</SelectItem>
                      <SelectItem value="price-asc">가격 낮은순</SelectItem>
                      <SelectItem value="price-desc">가격 높은순</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>
          </aside>

          {/* MAIN PRODUCTS - ~65% (almost full width feel) */}
          <main className="flex-1">
            <div className="flex justify-between items-center mb-8">
              <h1 className="text-3xl font-bold">허브다섯메 상품</h1>
              <p className="text-slate-500">{filteredProducts.length}개 상품</p>
            </div>

            {loading ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {[...Array(8)].map((_, i) => (
                  <div key={i} className="animate-pulse bg-white rounded-2xl overflow-hidden h-80" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {paginatedProducts.map((product) => (
                  <Card key={product.id} className="group overflow-hidden hover:shadow-xl transition-all duration-300 border border-gray-100">
                    <div className="relative h-60 bg-gray-100">
                      {product.urls?.[0] && (
                        <Image
                          src={product.urls[0]}
                          alt={product.product}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      )}
                      {product.soldout && (
                        <Badge className="absolute top-3 left-3 bg-red-500">품절</Badge>
                      )}
                    </div>

                    <CardContent className="p-4">
                      <h4 className="font-semibold text-sm line-clamp-2 mb-1">{product.product}</h4>
                      <p className="text-xs text-slate-500 mb-3">Size • {product.size}</p>

                      <div className="flex justify-between items-center mb-4">
                        <span className="font-bold text-emerald-600 text-lg">
                          {product.price ? `₩${product.price.toLocaleString()}` : '문의'}
                        </span>
                        <Badge variant="outline" className="text-xs">
                          {product.soldout ? '품절' : '판매중'}
                        </Badge>
                      </div>

                      <div className="flex gap-2">
                        <Button 
                          onClick={() => addToCart(product)}
                          size="sm" 
                          className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-xs"
                        >
                          <ShoppingCart className="w-4 h-4 mr-1" />
                          담기
                        </Button>
                        <Link href={`/description/${product.id}`} className="flex-1">
                          <Button size="sm" variant="outline" className="w-full text-xs">
                            <Eye className="w-4 h-4 mr-1" />
                            상세
                          </Button>
                        </Link>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            {/* PAGINATION */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-2 mt-10 flex-wrap">

                {/* << First */}
                <button
                  aria-label="First Page"
                  onClick={() => setCurrentPage(1)}
                  disabled={currentPage === 1}
                  className="p-2 border rounded hover:bg-slate-100 disabled:opacity-50"
                >
                  <ChevronsLeft className="w-4 h-4" />
                </button>

                {/* < Prev */}
                <button
                  aria-label="Previous Page"
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className="p-2 border rounded hover:bg-slate-100 disabled:opacity-50"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                {/* PAGE NUMBERS */}
                {(() => {
                  const pages: number[] = []

                  // 🔹 First 3
                  for (let i = 1; i <= Math.min(3, totalPages); i++) {
                    pages.push(i)
                  }

                  // 🔹 Middle (around current ±2)
                  const midStart = Math.max(5, currentPage - 2)
                  const midEnd = Math.min(totalPages - 3, currentPage + 2)

                  if (midStart > 3) {
                    pages.push(-1) // gap
                  }

                  for (let i = midStart; i <= midEnd; i++) {
                    if (i > 3 && i <= totalPages - 3) {
                      pages.push(i)
                    }
                  }

                  if (midEnd < totalPages - 3) {
                    pages.push(-2) // gap
                  }

                  // 🔹 Last 3
                  for (let i = Math.max(totalPages - 2, 3); i <= totalPages; i++) {
                    if (i > 3) pages.push(i)
                  }

                  return pages.map((p, idx) =>
                    p < 0 ? (
                      <span key={idx} className="px-2 text-slate-400">
                        ...
                      </span>
                    ) : (
                      <button
                        key={idx}
                        aria-label={`Page ${p}`}
                        onClick={() => setCurrentPage(p)}
                        className={`px-3 py-1 border rounded transition ${
                          currentPage === p
                            ? "bg-emerald-600 text-white"
                            : "hover:bg-slate-100"
                        }`}
                      >
                        {p}
                      </button>
                    )
                  )
                })()}

                {/* > Next */}
                <button
                  aria-label="Next Page"
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className="p-2 border rounded hover:bg-slate-100 disabled:opacity-50"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>

                {/* >> Last */}
                <button
                  aria-label="Last Page"
                  onClick={() => setCurrentPage(totalPages)}
                  disabled={currentPage === totalPages}
                  className="p-2 border rounded hover:bg-slate-100 disabled:opacity-50"
                >
                  <ChevronsRight className="w-4 h-4" />
                </button>

              </div>
            )}
          </main>

          {/* RIGHT SIDEBAR - Subscribe & Contact (20%) */}
          <aside className="lg:w-80 flex-shrink-0 space-y-6">
            {/* Subscribe */}
            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
                  <Mail className="w-5 h-5 text-emerald-600" />
                  뉴스레터 구독
                </h3>
                <p className="text-sm text-slate-600 mb-4">신상품과 특별 할인 정보를 받아보세요.</p>
                <Input placeholder="이메일 주소 입력" className="mb-3" />
                <Button className="w-full bg-emerald-600 hover:bg-emerald-700">구독하기</Button>
              </CardContent>
            </Card>

            {/* Contact */}
            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold text-lg mb-4">문의하기</h3>
                <div className="space-y-5 text-sm">
                  <div className="flex gap-3">
                    <Phone className="w-5 h-5 text-slate-400 mt-0.5" />
                    <div>
                      <div className="font-medium">대표번호</div>
                      <a href="tel:02-430-7320" className="text-emerald-600 hover:underline">02-430-7320</a>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <MapPin className="w-5 h-5 text-slate-400 mt-0.5" />
                    <div>
                      <div className="font-medium">주소</div>
                      <div className="text-slate-600">서울 송파구 방이동 436-8</div>
                    </div>
                  </div>
                </div>

                <div className="mt-8 pt-6 border-t border-slate-100">
                  <Input placeholder="이름" className="mb-3" />
                  <Input placeholder="이메일" className="mb-3" />
                  <Input placeholder="문의 내용" className="mb-4" />
                  <Button className="w-full">문의 보내기</Button>
                </div>
              </CardContent>
            </Card>
          </aside>
        </div>
      </div>

      {/* Footer */}
      <Footer />
    </div>
  )
}