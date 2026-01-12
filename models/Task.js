import mongoose from "mongoose";

const taskSchema = new mongoose.Schema({
  title: { type: String, default: "" },
  description: { type: String, default: "" },

  platform: {
    type: String,
    enum: [
      "twitter",
      "youtube",
      "tiktok",
      "instagram",
      "telegram",
      "facebook",
      "generic"
    ],
    required: true,
  },

  action: {
    type: String,
    required: true,
  },

  instruction: {
    type: String,
    default: "",
  },

  // URL logic (platform-specific)
  url: {
    type: String,
    required: function () {
      // YOUTUBE: URL is NOT required if channelId exists
      if (this.platform === "youtube" && this.channelId) return false;

      const requiresURL = ["generic", "tiktok", "instagram", "facebook"];
      return (
        requiresURL.includes(this.platform) ||
        (this.platform === "youtube" && !this.channelId)
      );
    },
  },

  // IMPORTANT FIX → reward$TST is an INVALID JS variable name
  // Replaced with rewardTST
  rewardTST: {
    type: Number,
    required: true,
    min: [0.01, "Reward must be greater than 0"],
  },

  twitterHandle: { type: String, default: null },
  tweetId: { type: String, default: null },
  channelId: { type: String, default: null },
  pageId: { type: String, default: null },
  username: { type: String, default: null },
  groupLink: { type: String, default: null },

  completions: [
    {
      userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
      wallet: { type: String },
      completedAt: { type: Date, default: Date.now },
    }
  ],

  totalCompletions: {
    type: Number,
    default: 0,
  },

  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.model("Task", taskSchema);