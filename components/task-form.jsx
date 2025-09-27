"use client"

import { useState } from "react"
import { useSWRConfig } from "swr"

export default function TaskForm() {
  const { mutate } = useSWRConfig()
  const [title, setTitle] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  async function onSubmit(e) {
    e.preventDefault()
    if (!title.trim()) return
    setLoading(true)
    setError("")
    try {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data?.error || "Failed to create")
      setTitle("")
      mutate((key) => typeof key === "string" && key.startsWith("/api/tasks"))
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex items-center gap-2">
      <input
        className="border rounded px-3 py-2 flex-1"
        placeholder="New task title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />
      <button type="submit" className="bg-black text-white rounded px-4 py-2 disabled:opacity-50" disabled={loading}>
        Add
      </button>
      {error ? <span className="text-red-600 text-sm">{error}</span> : null}
    </form>
  )
}
