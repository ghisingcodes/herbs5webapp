// lib/hooks/useAuth.ts
import { useState, useEffect } from 'react'
import { getAuth, onAuthStateChanged, signOut } from 'firebase/auth'
import { doc, getDoc } from 'firebase/firestore'
import { db } from '@/lib/firebase'

export function useAuth() {
  const [user, setUser] = useState<any>(null)
  const [userType, setUserType] = useState<"상인" | "개인" | "admin" | "관리자">("개인")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const auth = getAuth()

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser)

      if (firebaseUser) {
        try {
          const userDoc = await getDoc(doc(db, "Users", firebaseUser.uid))
          if (userDoc.exists()) {
            const data = userDoc.data()
            setUserType(data.userType || "개인")
          }
        } catch (err) {
          console.error("Failed to fetch user type", err)
        }
      } else {
        setUserType("개인")
      }
      setLoading(false)
    })

    return () => unsubscribe()
  }, [])

  const logout = async () => {
    const auth = getAuth()
    await signOut(auth)
  }

  return { user, userType, loading, logout }
}