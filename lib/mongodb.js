import mongoose from "mongoose"

let cached = global._mongooseConn
if (!cached) {
  cached = global._mongooseConn = { conn: null, promise: null }
}

export async function connectToDatabase() {
  if (cached.conn) return cached.conn
  if (!process.env.MONGODB_URI) {
    throw new Error("Missing MONGODB_URI env var")
  }
  if (!cached.promise) {
    mongoose.set("strictQuery", true)
    cached.promise = mongoose
      .connect(process.env.MONGODB_URI, {
        dbName: "app",
      })
      .then((m) => m)
  }
  cached.conn = await cached.promise
  return cached.conn
}
