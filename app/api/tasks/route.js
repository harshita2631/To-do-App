import { NextResponse } from "next/server"
import { getUserFromCookies } from "@/lib/auth"
import { connectToDatabase } from "@/lib/mongodb"
import Task from "@/models/task"
import { TaskCreateSchema } from "@/lib/validators"

export async function GET(req) {
  const user = await getUserFromCookies()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const q = searchParams.get("q")?.trim() || ""
  const completed = searchParams.get("completed")

  await connectToDatabase()

  const filter = { user: user._id }
  if (q) filter.title = { $regex: q, $options: "i" }
  if (completed === "true") filter.completed = true
  if (completed === "false") filter.completed = false

  const tasks = await Task.find(filter).sort({ createdAt: -1 }).lean()
  return NextResponse.json({ tasks })
}

export async function POST(req) {
  const user = await getUserFromCookies()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const json = await req.json()
  const parsed = TaskCreateSchema.safeParse(json)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  await connectToDatabase()
  const task = await Task.create({
    user: user._id,
    title: parsed.data.title,
    completed: false,
  })
  return NextResponse.json({ task })
}
