import { NextResponse } from "next/server"
import bcrypt from "bcryptjs"
import { connectToDatabase } from "@/lib/mongodb"
import User from "@/models/user"
import { RegisterSchema } from "@/lib/validators"
import { signToken, setAuthCookie } from "@/lib/auth"

export async function POST(req) {
  try {
    const json = await req.json()
    const parsed = RegisterSchema.safeParse(json)
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
    }

    const { name, email, password } = parsed.data
    await connectToDatabase()

    const exists = await User.findOne({ email })
    if (exists) {
      return NextResponse.json({ error: "Email already registered" }, { status: 409 })
    }

    const hash = await bcrypt.hash(password, 10)
    const user = await User.create({ name, email, password: hash })
    const token = signToken({ userId: user._id.toString(), email })

    const res = NextResponse.json({
      user: { id: user._id.toString(), name: user.name, email: user.email },
    })
    setAuthCookie(res, token)
    return res
  } catch (err) {
    return NextResponse.json({ error: "Registration failed" }, { status: 500 })
  }
}
