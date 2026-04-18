// components/Auth/LogoutConfirmDialog.tsx
'use client'

interface LogoutConfirmProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
}

export default function LogoutConfirmDialog({ isOpen, onClose, onConfirm }: LogoutConfirmProps) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onClose}>
      <div className="bg-white rounded-xl shadow-lg p-8 w-full max-w-xs relative" onClick={e => e.stopPropagation()}>
        <h2 className="text-lg font-bold mb-4 text-emerald-700">로그아웃 하시겠습니까?</h2>
        <div className="flex justify-end gap-2">
          <button className="px-4 py-2 rounded bg-gray-200 text-gray-700 font-semibold hover:bg-gray-300" onClick={onClose}>
            취소
          </button>
          <button className="px-4 py-2 rounded bg-emerald-600 text-white font-semibold hover:bg-emerald-700" onClick={onConfirm}>
            확인
          </button>
        </div>
      </div>
    </div>
  )
}