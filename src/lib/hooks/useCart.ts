// lib/hooks/useCart.ts
import { useState, useEffect } from 'react'

export function useCart() {
  const [cartItems, setCartItems] = useState<any[]>([])

  // Load from localStorage on mount (you can replace with API later)
  useEffect(() => {
    const saved = localStorage.getItem('cart')
    if (saved) setCartItems(JSON.parse(saved))
  }, [])

  // Save to localStorage whenever cart changes
  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cartItems))
  }, [cartItems])

  const addToCart = (product: any) => {
    setCartItems(prev => {
      const existing = prev.find(item => item.id === product.id)
      if (existing) {
        return prev.map(item =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        )
      } else {
        return [...prev, {
          id: product.id,
          name: product.product,
          price: product.price || 0,
          quantity: 1,
          image: product.urls?.[0] || '',
          size: product.size
        }]
      }
    })
  }

  const updateQuantity = (id: string, quantity: number) => {
    if (quantity < 1) return removeItem(id)
    setCartItems(prev => prev.map(item =>
      item.id === id ? { ...item, quantity } : item
    ))
  }

  const removeItem = (id: string) => {
    setCartItems(prev => prev.filter(item => item.id !== id))
  }

  const clearCart = () => setCartItems([])

  return {
    cartItems,
    addToCart,
    updateQuantity,
    removeItem,
    clearCart,
    totalItems: cartItems.reduce((sum, item) => sum + item.quantity, 0)
  }
}