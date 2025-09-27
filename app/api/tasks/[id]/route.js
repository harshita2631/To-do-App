import { NextResponse } from "next/server"
import { getUserFromCookies } from "@/lib/auth"
import { connectToDatabase } from "@/lib/mongodb"
import Task from "@/models/task"
import { TaskUpdateSchema } from "@/lib/validators"

export async function PATCH(req, { params }) {
  const user = await getUserFromCookies()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { id } = params
  const json = await req.json()
  const parsed = TaskUpdateSchema.safeParse(json)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  await connectToDatabase()
  const task = await Task.findOneAndUpdate({ _id: id, user: user._id }, { $set: parsed.data }, { new: true }).lean()

  if (!task) return NextResponse.json({ error: "Not found" }, { status: 404 })
  return NextResponse.json({ task })
}

export async function DELETE(_req, { params }) {
  const user = await getUserFromCookies()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { id } = params
  await connectToDatabase()
  const res = await Task.deleteOne({ _id: id, user: user._id })
  if (res.deletedCount === 0) return NextResponse.json({ error: "Not found" }, { status: 404 })
  return NextResponse.json({ ok: true })
}
