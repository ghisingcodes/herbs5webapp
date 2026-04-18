// components/Cart/CartSummary.tsx
'use client'

interface CartSummaryProps {
  cartItems: any[]
  selectedItems: Set<string>
  onSubmitOrder: (selectedOnly: boolean) => void
  onClearCart: () => void
}

export default function CartSummary({
  cartItems,
  selectedItems,
  onSubmitOrder,
  onClearCart
}: CartSummaryProps) {
  const selectedList = cartItems.filter(item => selectedItems.has(item.id))
  const hasSelection = selectedList.length > 0

  const totalAmount = cartItems.reduce((sum, item) => sum + (item.price || 0) * item.quantity, 0)
  const selectedAmount = selectedList.reduce((sum, item) => sum + (item.price || 0) * item.quantity, 0)

  return (
    <div className="border-t p-6 bg-gray-50">
      <div className="flex justify-between text-lg font-semibold mb-6">
        <span>총 금액</span>
        <span className="text-emerald-600">₩{totalAmount.toLocaleString()}</span>
      </div>

      <div className="space-y-3">
        <button
          onClick={() => onSubmitOrder(true)}
          disabled={!hasSelection}
          className="w-full py-3 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          선택한 상품 주문 ({selectedList.length}개)
        </button>

        <button
          onClick={() => onSubmitOrder(false)}
          className="w-full py-3 bg-emerald-600 text-white rounded-xl font-medium hover:bg-emerald-700"
        >
          전체 상품 주문 ({cartItems.length}개)
        </button>

        <button
          onClick={onClearCart}
          className="w-full py-3 text-red-600 hover:bg-red-50 rounded-xl font-medium border border-red-200"
        >
          장바구니 비우기
        </button>
      </div>
    </div>
  )
}