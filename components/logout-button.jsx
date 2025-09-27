"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"

export default function LogoutButton() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  async function onLogout() {
    setLoading(true)
    await fetch("/api/auth/logout", { method: "POST" })
    router.replace("/login")
  }

  return (
    <button onClick={onLogout} className="text-sm underline disabled:opacity-50" disabled={loading}>
      {loading ? "Signing out..." : "Logout"}
    </button>
  )
}
