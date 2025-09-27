import { redirect } from "next/navigation"
import { getUserFromCookies } from "@/lib/auth"
import TaskForm from "@/components/task-form"
import TaskList from "@/components/task-list"
import LogoutButton from "@/components/logout-button"

export default async function DashboardPage() {
  const user = await getUserFromCookies()
  if (!user) redirect("/login")

  return (
    <main className="max-w-screen-md mx-auto p-6 space-y-6">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-balance">Welcome, {user.name || user.email}</h1>
          <p className="text-sm text-gray-600">Your tasks</p>
        </div>
        <LogoutButton />
      </header>
      <TaskForm />
      <TaskList />
    </main>
  )
}
