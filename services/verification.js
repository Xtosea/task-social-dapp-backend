import mongoose from "mongoose";
const schema = new mongoose.Schema({
  token: String,
  wallet: String,
  expiresAt: Number,
  used: { type: Boolean, default: false },
  tgUserId: Number,
});
export default mongoose.model("Verification", schema);