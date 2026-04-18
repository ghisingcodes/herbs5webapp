
// components/Auth/ForgotPasswordModal.tsx
'use client'

import { useState, FormEvent } from 'react'

interface ForgotPasswordModalProps {
  isOpen: boolean
  onClose: () => void
  onBackToLogin: () => void
}

export default function ForgotPasswordModal({ isOpen, onClose, onBackToLogin }: ForgotPasswordModalProps) {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  if (!isOpen) return null

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setMessage('')
    setLoading(true)

    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || '요청 실패')
      }

      setMessage("비밀번호 재설정 이메일이 전송되었습니다. 이메일을 확인해주세요.")
      setTimeout(() => {
        onClose()
        setMessage('')
        setEmail('')
      }, 3000)
    } catch (err: any) {
      setError(err.message || "비밀번호 재설정 요청에 실패했습니다.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onClose}>
      <form
        className="bg-white rounded-xl shadow-lg p-8 w-full max-w-sm relative"
        onClick={e => e.stopPropagation()}
        onSubmit={handleSubmit}
      >
        <button type="button" className="absolute top-3 right-3 text-2xl text-gray-400 hover:text-gray-700" onClick={onClose}>✕</button>

        <h2 className="text-xl font-bold mb-4 text-emerald-700">비밀번호 재설정</h2>

        <p className="text-sm text-gray-600 mb-4">
          가입하신 이메일 주소를 입력하시면, 비밀번호 재설정 링크를 보내드립니다.
        </p>

        <input
          type="email"
          required
          placeholder="이메일 주소"
          className="w-full mb-4 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-400"
          value={email}
          onChange={e => setEmail(e.target.value)}
        />

        {message && <div className="text-green-700 bg-green-50 p-3 rounded mb-4 text-sm">{message}</div>}
        {error && <div className="text-red-700 bg-red-50 p-3 rounded mb-4 text-sm">{error}</div>}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-emerald-600 text-white rounded-lg py-2 font-semibold disabled:opacity-60"
        >
          {loading ? "전송 중..." : "비밀번호 재설정 이메일 전송"}
        </button>

        <div className="text-center mt-4">
          <button type="button" onClick={() => { onClose(); onBackToLogin() }} className="text-sm text-purple-600 hover:underline">
            로그인으로 돌아가기
          </button>
        </div>
      </form>
    </div>
  )
}