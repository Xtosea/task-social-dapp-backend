// backend/models/Verification.js
import mongoose from "mongoose";

const VerificationSchema = new mongoose.Schema({
  token: { type: String, required: true, index: true },
  wallet: { type: String, required: true },
  expiresAt: { type: Number, required: true },
  used: { type: Boolean, default: false },
  tgUserId: { type: Number, default: null },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model("Verification", VerificationSchema);