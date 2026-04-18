// components/Auth/SignupConfirmDialog.tsx
'use client'

interface SignupConfirmProps {
  isOpen: boolean
  data: any | null
  onClose: () => void
  onConfirm: () => Promise<void>
  loading: boolean
}

export default function SignupConfirmDialog({
  isOpen,
  data,
  onClose,
  onConfirm,
  loading
}: SignupConfirmProps) {
  if (!isOpen || !data) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onClose}>
      <div className="bg-white rounded-xl shadow-lg p-8 w-full max-w-xs relative" onClick={e => e.stopPropagation()}>
        <h2 className="text-lg font-bold mb-4 text-emerald-700">회원가입 정보를 확인해주세요</h2>

        <div className="mb-4 text-gray-700 space-y-1">
          <div><span className="font-semibold">회원구분:</span> {data.userType}</div>
          <div><span className="font-semibold">{data.userType === "상인" ? "상호명" : "이름"}:</span> {data.name}</div>
          <div><span className="font-semibold">이메일:</span> {data.email}</div>
          {data.nickname && <div><span className="font-semibold">닉네임:</span> {data.nickname}</div>}
        </div>

        <div className="flex justify-end gap-2">
          <button
            className="px-4 py-2 rounded bg-gray-200 text-gray-700 font-semibold hover:bg-gray-300"
            onClick={onClose}
          >
            취소
          </button>
          <button
            className="px-4 py-2 rounded bg-emerald-600 text-white font-semibold hover:bg-emerald-700 disabled:opacity-50"
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? "가입 중..." : "확인"}
          </button>
        </div>
      </div>
    </div>
  )
}