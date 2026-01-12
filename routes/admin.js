// backend/routes/admin.js
import express from "express";
import Task from "../models/Task.js";
import { verifyAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

// -------------------------
// CREATE TASK (JWT protected)
// -------------------------
router.post("/tasks/create/:platform", verifyAdmin, async (req, res) => {
  try {
    const { platform } = req.params;
    const {
      title,
      action,
      rewardTST,
      url,
      username,
      pageId,
      groupLink,
      channelId,
      tweetId,
      twitterHandle,
      instruction,      // NEW
      adminComment      // NEW
    } = req.body;

    // Validate required fields
    if (!action || rewardTST === undefined) {
      return res.status(400).json({ message: "Missing required fields: action or rewardTST" });
    }

    const rewardValue = Number(rewardTST);
    if (isNaN(rewardValue) || rewardValue <= 0) {
      return res.status(400).json({ message: "Reward $TST must be a positive number" });
    }

    // Construct task data
    const taskData = {
      title: title || "",
      action,
      platform,
      rewardTST: rewardValue,

      // SAVE BOTH FIELDS
      instruction: instruction || "",
      adminComment: adminComment || instruction || "",

      url: url || null,
      username: username || null,
      channelId: channelId || null,
      twitterHandle: twitterHandle || null,
      tweetId: tweetId || null,
      pageId: pageId || null,
      groupLink: groupLink || null,
    };

    // Platform-specific validations
    switch (platform) {
      case "twitter":
        if (!taskData.twitterHandle)
          return res.status(400).json({ message: "Missing Twitter handle" });
        break;

      case "youtube":
        if (!taskData.channelId && !taskData.url)
          return res.status(400).json({ message: "Provide YouTube Channel ID or URL" });
        break;

      case "instagram":
      case "tiktok":
        if (!taskData.username)
          return res.status(400).json({ message: `Missing ${platform} username` });
        break;

      case "facebook":
        if (!taskData.pageId)
          return res.status(400).json({ message: "Missing Facebook Page ID" });
        break;

      case "telegram":
        if (!taskData.groupLink)
          return res.status(400).json({ message: "Missing Telegram group link" });
        break;

      case "generic":
        if (!taskData.url)
          return res.status(400).json({ message: "Missing URL for generic task" });
        break;

      default:
        return res.status(400).json({ message: "Invalid platform" });
    }

    const task = await Task.create(taskData);

    res.json({ message: `✅ ${platform} task created successfully`, task });

  } catch (err) {
    console.error("Task creation error:", err);
    res.status(500).json({ message: "Internal server error" });
  }
});

export default router;