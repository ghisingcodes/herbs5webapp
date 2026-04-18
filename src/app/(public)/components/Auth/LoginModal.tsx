// components/Auth/LoginModal.tsx
'use client'

import { useState } from 'react';
import { signInWithEmailAndPassword, getAuth } from 'firebase/auth';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenSignup: () => void;
  onOpenForgot: () => void;
  onSuccess: () => void;
}

export default function LoginModal({
  isOpen,
  onClose,
  onOpenSignup,
  onOpenForgot,
  onSuccess,
}: LoginModalProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const auth = getAuth();
      const userCredential = await signInWithEmailAndPassword(auth, email, password);

      // Get ID token
      const idToken = await userCredential.user.getIdToken();

      // Call API to set session cookie + role
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || '세션 설정 실패');
      }

      onSuccess();   // This will show toast and close modal
      onClose();
    } catch (err: any) {
      setError(err.message || '이메일 또는 비밀번호가 올바르지 않습니다.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onClose}>
      <form
        className="bg-white rounded-xl shadow-lg p-8 w-full max-w-sm relative"
        onClick={e => e.stopPropagation()}
        onSubmit={handleSubmit}
      >
        <button
          type="button"
          className="absolute top-3 right-3 text-2xl text-gray-400 hover:text-gray-700"
          onClick={onClose}
        >
          ✕
        </button>

        <h2 className="text-xl font-bold mb-4 text-emerald-700">로그인</h2>

        <input
          type="email"
          required
          placeholder="이메일"
          className="w-full mb-3 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <div className="relative mb-3">
          <input
            type={showPassword ? "text" : "password"}
            required
            placeholder="비밀번호"
            className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 pr-12"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button
            type="button"
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? "숨김" : "보기"}
          </button>
        </div>

        {error && <div className="text-red-500 text-sm mb-3">{error}</div>}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-emerald-600 text-white rounded-lg py-2.5 font-semibold disabled:opacity-60"
        >
          {loading ? "로그인 중..." : "로그인"}
        </button>

        <div className="text-center mt-4 text-sm">
          <button type="button" onClick={onOpenForgot} className="text-emerald-600 hover:underline">
            비밀번호를 잊으셨나요?
          </button>
        </div>

        <div className="text-center mt-2 text-sm text-gray-600">
          계정이 없으신가요?{' '}
          <button type="button" onClick={onOpenSignup} className="text-emerald-600 hover:underline">
            회원가입
          </button>
        </div>
      </form>
    </div>
  );
}