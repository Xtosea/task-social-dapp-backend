import express from "express";
import axios from "axios";
import Task from "../models/Task.js";
import User from "../models/User.js";
import RewardDistributor from "../services/rewardDistributor.js";

const router = express.Router();

router.post("/verify/telegram", async (req, res) => {
  try {
    const { taskId, telegramUsername } = req.body;

    const task = await Task.findById(taskId);
    if (!task) return res.json({ success: false });

    // Check if user joined the Telegram channel
    const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;

    const checkUrl = `https://api.telegram.org/bot${BOT_TOKEN}/getChatMember?chat_id=@${task.telegramChannel}&user_id=${telegramUsername}`;

    const tgCheck = await axios.get(checkUrl).catch(() => null);

    const status = tgCheck?.data?.result?.status;

    // Not joined
    if (!status || ["left", "kicked"].includes(status)) {
      return res.json({ success: false });
    }

    // Reward user
    await RewardDistributor.rewardUserTask(req.user.wallet, task.points);

    res.json({ success: true });

  } catch (err) {
    console.error(err);
    res.json({ success: false });
  }
});

export default router;