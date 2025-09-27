"use client"

import useSWR from "swr"
import { useMemo, useState } from "react"

const fetcher = (url) => fetch(url).then((r) => r.json())

export default function TaskList() {
  const [query, setQuery] = useState("")
  const [status, setStatus] = useState("all")

  const url = useMemo(() => {
    const u = new URL("/api/tasks", window.location.origin)
    if (query.trim()) u.searchParams.set("q", query.trim())
    if (status !== "all") u.searchParams.set("completed", status === "done" ? "true" : "false")
    return u.toString()
  }, [query, status])

  const { data, isLoading, mutate } = useSWR(url, fetcher)

  async function toggleComplete(id, completed) {
    await fetch(`/api/tasks/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completed }),
    })
    mutate()
  }

  async function removeTask(id) {
    await fetch(`/api/tasks/${id}`, { method: "DELETE" })
    mutate()
  }

  const tasks = data?.tasks || []

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <input
          className="border rounded px-3 py-2 flex-1"
          placeholder="Search tasks..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select className="border rounded px-3 py-2" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="all">All</option>
          <option value="open">Open</option>
          <option value="done">Completed</option>
        </select>
      </div>

      {isLoading ? (
        <p>Loading...</p>
      ) : tasks.length === 0 ? (
        <p className="text-sm text-gray-500">No tasks found.</p>
      ) : (
        <ul className="divide-y border rounded">
          {tasks.map((t) => (
            <li key={t._id} className="flex items-center justify-between p-3">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={t.completed}
                  onChange={(e) => toggleComplete(t._id, e.target.checked)}
                />
                <span className={t.completed ? "line-through text-gray-500" : ""}>{t.title}</span>
              </label>
              <button className="text-red-600" onClick={() => removeTask(t._id)}>
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
