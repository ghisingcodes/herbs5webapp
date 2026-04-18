// components/Cart/OrderFormModal.tsx
'use client'

import { useState } from 'react'

interface OrderFormModalProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (data: any) => void
  selectedItemsOnly?: boolean
}

export default function OrderFormModal({
  isOpen,
  onClose,
  onSubmit,
  selectedItemsOnly = false
}: OrderFormModalProps) {
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [notes, setNotes] = useState('')
  const [deliveryMethod, setDeliveryMethod] = useState<'배송' | '직접픽업'>('배송')

  if (!isOpen) return null

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit({ phone, address, notes, deliveryMethod })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl w-full max-w-lg" onClick={e => e.stopPropagation()}>
        <div className="p-6">
          <h2 className="text-2xl font-bold mb-6">주문 정보 입력</h2>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium mb-1">전화번호 <span className="text-red-500">*</span></label>
              <input
                type="tel"
                required
                value={phone}
                onChange={e => setPhone(e.target.value)}
                className="w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                placeholder="010-1234-5678"
              />
            </div>

            {deliveryMethod === '배송' && (
              <div>
                <label className="block text-sm font-medium mb-1">배송 주소 <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={e => setAddress(e.target.value)}
                  className="w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="상세 주소를 입력해주세요"
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium mb-1">요청사항 (선택)</label>
              <textarea
                value={notes}
                onChange={e => setNotes(e.target.value)}
                rows={3}
                className="w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                placeholder="배송 시 요청사항을 적어주세요"
              />
            </div>

            <div className="flex gap-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-3 border border-gray-300 rounded-xl font-medium"
              >
                취소
              </button>
              <button
                type="submit"
                className="flex-1 py-3 bg-emerald-600 text-white rounded-xl font-medium hover:bg-emerald-700"
              >
                주문하기
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}