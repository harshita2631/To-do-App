import mongoose from "mongoose"

const UserSchema = new mongoose.Schema(
  {
    name: { type: String, trim: true, default: "" },
    email: { type: String, required: true, unique: true, lowercase: true, index: true },
    password: { type: String, required: true }, // hashed
  },
  { timestamps: true },
)

export default mongoose.models.User || mongoose.model("User", UserSchema)
