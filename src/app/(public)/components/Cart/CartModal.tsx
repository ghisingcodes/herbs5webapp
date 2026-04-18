// components/Cart/CartModal.tsx
'use client'

import { useState } from 'react'
import CartItem from './CartItem'
import CartSummary from './CartSummary'

interface CartModalProps {
  isOpen: boolean
  onClose: () => void
  cartItems: any[]
  onUpdateQuantity: (id: string, quantity: number) => void
  onRemove: (id: string) => void
  onClearCart: () => void
  onSubmitOrder: (selectedOnly: boolean) => void
}

export default function CartModal({
  isOpen,
  onClose,
  cartItems,
  onUpdateQuantity,
  onRemove,
  onClearCart,
  onSubmitOrder
}: CartModalProps) {
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set())

  if (!isOpen) return null

  const toggleSelect = (id: string) => {
    const newSet = new Set(selectedItems)
    if (newSet.has(id)) newSet.delete(id)
    else newSet.add(id)
    setSelectedItems(newSet)
  }

  const selectAll = () => setSelectedItems(new Set(cartItems.map(i => i.id)))
  const deselectAll = () => setSelectedItems(new Set())

  const selectedCount = selectedItems.size
  const totalItems = cartItems.length

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={onClose}>
      <div
        className="cart-modal bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">🛒 장바구니</h2>
          <button onClick={onClose} className="text-3xl text-gray-400 hover:text-gray-600">✕</button>
        </div>

        {/* Info Banner */}
        <div className="px-6 py-3 bg-amber-50 border-b text-amber-800 text-sm">
          택배 거래는 제공하지 않습니다. 직접 방문 또는 용달차 이용 (운임 착불)
        </div>

        {cartItems.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center py-16 text-gray-400">
            <div className="text-6xl mb-4">🛍️</div>
            <p className="text-xl">장바구니가 비어있습니다</p>
          </div>
        ) : (
          <>
            {/* Selection controls */}
            <div className="px-6 py-3 border-b bg-gray-50 flex items-center justify-between text-sm">
              <div className="flex gap-4">
                <button onClick={selectAll} className="text-emerald-600 hover:underline">전체 선택</button>
                <button onClick={deselectAll} className="text-gray-600 hover:underline">전체 해제</button>
              </div>
              <span>선택됨: {selectedCount} / {totalItems}</span>
            </div>

            {/* Cart Items */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {cartItems.map(item => (
                <CartItem
                  key={item.id}
                  item={item}
                  isSelected={selectedItems.has(item.id)}
                  onToggleSelect={toggleSelect}
                  onUpdateQuantity={onUpdateQuantity}
                  onRemove={onRemove}
                />
              ))}
            </div>

            {/* Summary & Actions */}
            <CartSummary
              cartItems={cartItems}
              selectedItems={selectedItems}
              onSubmitOrder={onSubmitOrder}
              onClearCart={onClearCart}
            />
          </>
        )}
      </div>
    </div>
  )
}