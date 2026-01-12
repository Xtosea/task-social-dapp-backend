import mongoose from "mongoose";

const UpgradeHistorySchema = new mongoose.Schema({
  badgeName: String,
  cost: Number,
  date: { type: Date, default: Date.now },
});

const UserSchema = new mongoose.Schema({
  wallet: { type: String, required: true, unique: true },
  username: { type: String, default: "guest" },

  // Token / Points system
  rewardTST: { type: Number, default: 0 },   // total TST earned
  tstBalance: { type: Number, default: 0 },  // spendable balance
  earnings: { type: Number, default: 0 },

  // User Level & Badge
  level: { type: Number, default: 1 },
  badge: { type: String, default: "basic" },

  // Upgrade History
  upgradeHistory: [UpgradeHistorySchema],

  // Optional: Linked channels
  linkedChannels: { type: [String], default: [] },
});

const User = mongoose.model("User", UserSchema);
export default User;