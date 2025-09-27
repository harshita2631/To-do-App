"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"

export default function AuthForm({ mode = "login" }) {
  const router = useRouter()
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const isRegister = mode === "register"

  async function onSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setError("")
    try {
      const res = await fetch(`/api/auth/${isRegister ? "register" : "login"}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(isRegister ? { name, email, password } : { email, password }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data?.error || "Something went wrong")
      router.replace("/dashboard")
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={onSubmit} className="max-w-sm mx-auto w-full space-y-4">
      <h1 className="text-2xl font-semibold text-balance">{isRegister ? "Create account" : "Sign in"}</h1>
      {isRegister ? (
        <div className="flex flex-col gap-2">
          <label className="text-sm">Name</label>
          <input
            className="border rounded px-3 py-2"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ada Lovelace"
            required
          />
        </div>
      ) : null}
      <div className="flex flex-col gap-2">
        <label className="text-sm">Email</label>
        <input
          className="border rounded px-3 py-2"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          required
        />
      </div>
      <div className="flex flex-col gap-2">
        <label className="text-sm">Password</label>
        <input
          className="border rounded px-3 py-2"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          minLength={6}
          required
        />
      </div>
      {error ? <p className="text-red-600 text-sm">{error}</p> : null}
      <button
        type="submit"
        className="w-full bg-black text-white rounded px-4 py-2 disabled:opacity-50"
        disabled={loading}
      >
        {loading ? "Please wait..." : isRegister ? "Create account" : "Sign in"}
      </button>
      <p className="text-sm">
        {isRegister ? "Already have an account?" : "New here?"}{" "}
        <a className="underline" href={isRegister ? "/login" : "/register"}>
          {isRegister ? "Sign in" : "Create account"}
        </a>
      </p>
    </form>
  )
}
