// components/Auth/SignupModal.tsx
'use client'

import { useState, useEffect } from 'react'

interface SignupModalProps {
  isOpen: boolean
  onClose: () => void
  onOpenLogin: () => void
  onConfirmSignup: (data: any) => void
}

export default function SignupModal({
  isOpen,
  onClose,
  onOpenLogin,
  onConfirmSignup
}: SignupModalProps) {
  // All hooks must be at the top level, unconditionally
  const [userType, setUserType] = useState<"상인" | "개인">("상인")
  const [typedShopName, setTypedShopName] = useState('')
  const [email, setEmail] = useState('')
  const [nickname, setNickname] = useState('')
  const [password, setPassword] = useState('')
  const [password2, setPassword2] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showPassword2, setShowPassword2] = useState(false)
  const [authError, setAuthError] = useState('')
  const [loading, setLoading] = useState(false)

  const [shopNameSuggestions, setShopNameSuggestions] = useState<string[]>([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [isExistingShopName, setIsExistingShopName] = useState(false)

  // Real-time shop name check (useEffect must be AFTER all useState)
  useEffect(() => {
    if (userType !== "상인" || typedShopName.trim().length < 2) {
      setShopNameSuggestions([])
      setShowSuggestions(false)
      setAuthError('')
      return
    }

    const timer = setTimeout(() => {
      // Mock duplicate check
      const isDuplicate = ["테스트상회", "허브마트", "그린플라워"].some(name =>
        name.toLowerCase() === typedShopName.toLowerCase().trim()
      )

      if (isDuplicate) {
        setAuthError("이미 등록된 상호명입니다. 다른 상호명을 사용해주세요.")
      } else {
        setAuthError('')
      }

      // Mock suggestions
      const mock = ["테스트 상회", "허브마트 서울", "그린플라워", "플랜트킹"]
      setShopNameSuggestions(mock.filter(n =>
        n.toLowerCase().includes(typedShopName.toLowerCase().trim())
      ))
      setShowSuggestions(true)
    }, 500)

    return () => clearTimeout(timer)
  }, [typedShopName, userType])

  if (!isOpen) return null

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setAuthError('')

    if (password.length < 6) {
      setAuthError("비밀번호는 6자 이상이어야 합니다.")
      return
    }
    if (password !== password2) {
      setAuthError("비밀번호가 일치하지 않습니다.")
      return
    }

    onConfirmSignup({
      name: typedShopName.trim(),
      email: email.trim(),
      password,
      password2,
      nickname: nickname.trim() || undefined,
      userType,
      isExistingShopName
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onClose}>
      <form
        className="bg-white rounded-xl shadow-2xl p-8 w-full max-w-md relative max-h-[92vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}
        onSubmit={handleSubmit}
      >
        <button
          type="button"
          className="absolute top-4 right-4 text-2xl text-gray-500 hover:text-gray-800"
          onClick={onClose}
        >
          ✕
        </button>

        <h2 className="text-2xl font-bold mb-6 text-emerald-700 text-center">회원가입</h2>

        {/* User Type */}
        <div className="flex justify-center gap-10 mb-6">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              value="상인"
              checked={userType === "상인"}
              onChange={() => setUserType("상인")}
              className="w-4 h-4 text-emerald-600"
            />
            상인
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              value="개인"
              checked={userType === "개인"}
              onChange={() => setUserType("개인")}
              className="w-4 h-4 text-emerald-600"
            />
            개인
          </label>
        </div>

        {/* Shop Name */}
        <div className="mb-5 relative">
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            {userType === "상인" ? "상호명" : "이름"} <span className="text-red-500">*</span>
          </label>
          <input
            required
            value={typedShopName}
            onChange={(e) => setTypedShopName(e.target.value)}
            placeholder={userType === "상인" ? "상호명을 입력하세요" : "이름을 입력하세요"}
            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />

          {userType === "상인" && typedShopName.trim().length >= 2 && (
            <div className="mt-1.5 text-xs">
              {authError ? (
                <span className="text-red-600">⚠ {authError}</span>
              ) : (
                <span className="text-emerald-600">✓ 사용 가능한 상호명입니다</span>
              )}
            </div>
          )}

          {userType === "상인" && showSuggestions && shopNameSuggestions.length > 0 && (
            <ul className="absolute z-20 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto">
              {shopNameSuggestions.map((name, idx) => (
                <li
                  key={idx}
                  className="px-4 py-2.5 hover:bg-gray-50 cursor-pointer text-sm border-b last:border-b-0"
                  onClick={() => {
                    setTypedShopName(name)
                    setShowSuggestions(false)
                    setIsExistingShopName(true)
                    setAuthError('')
                  }}
                >
                  {name}
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Email */}
        <div className="mb-5">
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            이메일 <span className="text-red-500">*</span>
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="example@email.com"
            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        {/* Nickname */}
        <div className="mb-5">
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            닉네임 (선택)
          </label>
          <input
            value={nickname}
            onChange={e => setNickname(e.target.value)}
            placeholder="닉네임을 입력하세요"
            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        {/* Password */}
        <div className="mb-5">
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            비밀번호 <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              required
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="6자 이상 입력"
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 pr-10"
            />
            <button
              type="button"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? "숨김" : "보기"}
            </button>
          </div>
        </div>

        {/* Confirm Password */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            비밀번호 확인 <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <input
              type={showPassword2 ? "text" : "password"}
              required
              value={password2}
              onChange={e => setPassword2(e.target.value)}
              placeholder="비밀번호 재입력"
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 pr-10"
            />
            <button
              type="button"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
              onClick={() => setShowPassword2(!showPassword2)}
            >
              {showPassword2 ? "숨김" : "보기"}
            </button>
          </div>
        </div>

        {authError && (
          <div className="mb-5 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
            {authError}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-emerald-600 text-white font-medium rounded-lg hover:bg-emerald-700 transition disabled:opacity-60"
        >
          {loading ? "처리 중..." : "회원가입"}
        </button>

        <div className="text-center mt-5 text-sm text-gray-600">
          이미 계정이 있으신가요?{' '}
          <button
            type="button"
            onClick={onOpenLogin}
            className="text-emerald-600 hover:underline font-medium"
          >
            로그인
          </button>
        </div>
      </form>
    </div>
  )
}