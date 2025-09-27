import { NextResponse } from "next/server"
import bcrypt from "bcryptjs"
import { connectToDatabase } from "@/lib/mongodb"
import User from "@/models/user"
import { LoginSchema } from "@/lib/validators"
import { signToken, setAuthCookie } from "@/lib/auth"

export async function POST(req) {
  try {
    const json = await req.json()
    const parsed = LoginSchema.safeParse(json)
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
    }

    const { email, password } = parsed.data
    await connectToDatabase()

    const user = await User.findOne({ email })
    if (!user) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 })
    }

    const ok = await bcrypt.compare(password, user.password)
    if (!ok) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 })
    }

    const token = signToken({ userId: user._id.toString(), email })
    const res = NextResponse.json({
      user: { id: user._id.toString(), name: user.name, email: user.email },
    })
    setAuthCookie(res, token)
    return res
  } catch {
    return NextResponse.json({ error: "Login failed" }, { status: 500 })
  }
}
