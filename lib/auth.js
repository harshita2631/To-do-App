import { cookies } from "next/headers"
import jwt from "jsonwebtoken"
import { connectToDatabase } from "./mongodb.js"
import User from "@/models/user"

export const AUTH_COOKIE = "token"

function getJwtSecret() {
  const secret = process.env.JWT_SECRET
  if (!secret) throw new Error("Missing JWT_SECRET env var")
  return secret
}

export function signToken(payload) {
  return jwt.sign(payload, getJwtSecret(), { expiresIn: "7d" })
}

export function verifyToken(token) {
  try {
    return jwt.verify(token, getJwtSecret())
  } catch {
    return null
  }
}

export function setAuthCookie(response, token) {
  // Works with NextResponse instances
  response.cookies.set({
    name: AUTH_COOKIE,
    value: token,
    httpOnly: true,
    path: "/",
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 7, // 7 days
  })
}

export function clearAuthCookie(response) {
  response.cookies.set({
    name: AUTH_COOKIE,
    value: "",
    httpOnly: true,
    path: "/",
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 0,
  })
}

export async function getUserFromCookies() {
  const cookieStore = cookies()
  const token = cookieStore.get(AUTH_COOKIE)?.value
  if (!token) return null
  const decoded = verifyToken(token)
  if (!decoded?.userId) return null
  await connectToDatabase()
  const user = await User.findById(decoded.userId).select("-password").lean()
  return user || null
}
