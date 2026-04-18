'use client'

import { useState, useMemo, useCallback, useEffect } from 'react'

// Components
import LoginModal from './components/Auth/LoginModal'
import SignupModal from './components/Auth/SignupModal'
import SignupConfirmDialog from './components/Auth/SignupConfirmDialog'
import ForgotPasswordModal from './components/Auth/ForgotPasswordModal'

import MainHeader from './components/Header/MainHeader'
import TopBar from './components/Header/TopBar'
import FeaturedProductsSlider from './components/Product/FeaturedProductsSlider'
import TopUpdatedProducts from './components/Product/TopUpdatedProducts'
import EdibleFragranceSection from './components/Product/EdibleFragranceSection'
import ProductDetailSlider from './components/Product/ProductDetailSlider'
import Carousel from './components/Common/Carousel'
import Footer from './components/Footer'

// Hooks
import { useAuth } from '@/lib/hooks/useAuth'
import { useCart } from '@/lib/hooks/useCart'
import { useProducts } from '@/lib/hooks/useProducts'

export default function Home() {

  const { user, userType, logout, loading: authLoading } = useAuth()
  const { cartItems, addToCart } = useCart()

  const isLoggedIn = !!user

  /* ---------------- MODALS ---------------- */
  const [showLogin, setShowLogin] = useState(false)
  const [showSignup, setShowSignup] = useState(false)
  const [showForgotPassword, setShowForgotPassword] = useState(false)
  const [showSignupConfirm, setShowSignupConfirm] = useState(false)
  const [pendingSignup, setPendingSignup] = useState<any>(null)
  const [showCart, setShowCart] = useState(false)
  

  const [search, setSearch] = useState("")

  /* ---------------- SHOP NAME ---------------- */
  const shopName = useMemo(() => {
    if (!user) return undefined
    return user.displayName || user.email?.split('@')[0] || undefined
  }, [user])

  /* ---------------- PRODUCTS ---------------- */
  const {
    products,
    latelyUpdatedProducts,
    featuredProducts,
    latestWithDetails,
    edibleProducts,
    fragranceProducts,
    loading: productsLoading
  } = useProducts(shopName)

  // ================= DEBUG =================
  useEffect(() => {
    console.log('=== HOME DEBUG ===', {
      productsLoading,
      totalProducts: products.length,
      latelyUpdated: latelyUpdatedProducts.length,
      featured: featuredProducts.length,
      edible: edibleProducts.length,
      fragrance: fragranceProducts.length,
      latestDetail: latestWithDetails.length,
      shopName,
      user: !!user
    })
  }, [productsLoading, products, latelyUpdatedProducts, featuredProducts, edibleProducts, fragranceProducts, latestWithDetails, shopName, user])

  /* ---------------- CART HANDLER ---------------- */
  const handleAddToCart = useCallback((product: any) => {
    if (!isLoggedIn) {
      setShowLogin(true)
      return
    }
    addToCart(product)
  }, [isLoggedIn, addToCart])

  /* ---------------- LOGOUT ---------------- */
  const handleLogout = async () => {
    try {
      await logout()
      await fetch("/api/auth/logout", { method: "POST", credentials: "include" })
    } catch (err) {
      console.error(err)
      alert("로그아웃 실패")
    }
  }

  /* ---------------- LOADING ---------------- */
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-lg text-slate-500">로딩 중...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-emerald-50">

      {/* HEADER */}
      <div className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b shadow-sm">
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
      </div>

      {/* HERO + FEATURED */}
      <section>
        <div className="h-[55vh] relative">
          <Carousel />
        </div>

        <div className="bg-white py-6 border-b">
          <FeaturedProductsSlider
            featuredProducts={featuredProducts}
            isLoggedIn={isLoggedIn}
            onAddToCart={handleAddToCart}
            loading={productsLoading}
          />
        </div>
      </section>

      {/* MAIN CONTENT - Always show sections */}
      <main className="px-4 py-12 space-y-16">

        <TopUpdatedProducts
          latelyUpdatedProducts={latelyUpdatedProducts}
          loading={productsLoading}
          isLoggedIn={isLoggedIn}
          onAddToCart={handleAddToCart}
        />

        <EdibleFragranceSection
          edibleProducts={edibleProducts}
          fragranceProducts={fragranceProducts}
          isLoggedIn={isLoggedIn}
          loading={productsLoading}
          onAddToCart={handleAddToCart}
        />

        <ProductDetailSlider
          products={latestWithDetails}
          isLoggedIn={isLoggedIn}
          loading={productsLoading}
          onAddToCart={handleAddToCart}
        />

        {/* Fallback message if everything is empty */}
        {!productsLoading && 
          latelyUpdatedProducts.length === 0 && 
          featuredProducts.length === 0 && 
          edibleProducts.length === 0 && 
          fragranceProducts.length === 0 && 
          latestWithDetails.length === 0 && (
          <div className="text-center py-20 text-slate-500 text-lg">
            현재 등록된 상품이 없습니다.<br />
            곧 다양한 상품을 준비하겠습니다.
          </div>
        )}

      </main>

      {/* MODALS */}
      <LoginModal
        isOpen={showLogin}
        onClose={() => setShowLogin(false)}
        onOpenSignup={() => { setShowLogin(false); setShowSignup(true) }}
        onOpenForgot={() => { setShowLogin(false); setShowForgotPassword(true) }}
        onSuccess={() => setShowLogin(false)}
      />

      <SignupModal
        isOpen={showSignup}
        onClose={() => setShowSignup(false)}
        onOpenLogin={() => { setShowSignup(false); setShowLogin(true) }}
        onConfirmSignup={(data) => {
          setPendingSignup(data)
          setShowSignupConfirm(true)
        }}
      />

      <SignupConfirmDialog
        isOpen={showSignupConfirm}
        data={pendingSignup}
        onClose={() => setShowSignupConfirm(false)}
        onConfirm={async () => {
          setShowSignupConfirm(false)
        }}
        loading={false}
      />

      <ForgotPasswordModal
        isOpen={showForgotPassword}
        onClose={() => setShowForgotPassword(false)}
        onBackToLogin={() => { setShowForgotPassword(false); setShowLogin(true) }}
      />

      <Footer />

    </div>
  )
}