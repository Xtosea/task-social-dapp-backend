import mongoose from "mongoose";

const AdminUserSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true }, // email
  passwordHash: { type: String, required: true },           // hashed password
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model("AdminUser", AdminUserSchema);