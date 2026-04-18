// components/Cart/CartItem.tsx
'use client'

import Image from 'next/image'

interface CartItemProps {
  item: {
    id: string
    name: string
    price: number
    quantity: number
    image: string
    size: string
  }
  isSelected: boolean
  onToggleSelect: (id: string) => void
  onUpdateQuantity: (id: string, quantity: number) => void
  onRemove: (id: string) => void
}

export default function CartItem({
  item,
  isSelected,
  onToggleSelect,
  onUpdateQuantity,
  onRemove
}: CartItemProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 border border-gray-200 rounded-lg bg-white">
      {/* Checkbox */}
      <input
        type="checkbox"
        checked={isSelected}
        onChange={() => onToggleSelect(item.id)}
        className="w-5 h-5 text-emerald-600 rounded focus:ring-emerald-500 mt-1 sm:mt-0"
      />

      {/* Image */}
      <div className="w-16 h-16 sm:w-20 sm:h-20 flex-shrink-0 relative rounded-lg overflow-hidden border">
        <Image
          src={item.image || '/logo.gif'}
          alt={item.name}
          fill
          className="object-cover"
        />
      </div>

      {/* Details */}
      <div className="flex-1 min-w-0">
        <h4 className="font-semibold text-gray-900 line-clamp-2">{item.name}</h4>
        <p className="text-sm text-gray-600">크기: {item.size}</p>

        <div className="mt-2 flex items-center gap-3">
          {item.price > 0 ? (
            <span className="font-bold text-emerald-600">₩{item.price.toLocaleString()}</span>
          ) : (
            <span className="text-orange-600 text-sm font-medium">가격 미정 (주문 후 확인)</span>
          )}
        </div>
      </div>

      {/* Quantity & Remove */}
      <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-6">
        <div className="flex items-center border border-gray-300 rounded-lg">
          <button
            onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
            className="w-8 h-8 flex items-center justify-center text-gray-600 hover:bg-gray-100 rounded-l-lg"
          >
            −
          </button>
          <span className="w-10 text-center font-medium">{item.quantity}</span>
          <button
            onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
            className="w-8 h-8 flex items-center justify-center text-gray-600 hover:bg-gray-100 rounded-r-lg"
          >
            +
          </button>
        </div>

        <button
          onClick={() => onRemove(item.id)}
          className="text-red-500 hover:text-red-700 text-sm font-medium"
        >
          삭제
        </button>
      </div>
    </div>
  )
}