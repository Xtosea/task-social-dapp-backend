import express from "express";
import Task from "../models/Task.js";
import User from "../models/User.js";
import CompletedTask from "../models/CompletedTask.js";

const router = express.Router();

/* ============================================
   GET ALL TASKS
============================================ */
router.get("/", async (req, res) => {
  try {
    const tasks = await Task.find().sort({ createdAt: -1 });
    res.json(tasks);
  } catch (err) {
    console.error("GET /tasks error:", err);
    res.status(500).json({ message: "Failed to fetch tasks" });
  }
});

/* ============================================
   VERIFY / CLAIM TASK
============================================ */
router.post("/verify/:platform", async (req, res) => {
  const { platform } = req.params;
  const { taskId, wallet } = req.body;

  if (!taskId || !wallet) {
    return res.status(400).json({ message: "Task ID and wallet required" });
  }

  try {
    const user = await User.findOne({ wallet });
    if (!user) return res.status(404).json({ message: "User not found" });

    const task = await Task.findById(taskId);
    if (!task) return res.status(404).json({ message: "Task not found" });

    const alreadyDone = await CompletedTask.findOne({ wallet, taskId });
    if (alreadyDone) {
      return res.json({ message: "Task already completed", completed: true });
    }

    await CompletedTask.create({
      wallet,
      taskId,
      platform,
      reward: task.rewardTST || 0,
    });

    user.earnings = (user.earnings || 0) + (task.rewardTST || 0);
    await user.save();

    res.json({
      message: `Task completed! You earned ${task.rewardTST || 0} TST`,
      completed: true,
    });
  } catch (err) {
    console.error("POST /verify error:", err);
    res.status(500).json({ message: "Server error during verification" });
  }
});

/* ============================================
   GET USER EARNINGS
============================================ */
router.get("/earnings/:wallet", async (req, res) => {
  try {
    const { wallet } = req.params;

    const user = await User.findOne({ wallet });
    if (!user) return res.status(404).json({ message: "User not found" });

    res.json({
      wallet,
      earnings: user.earnings || 0,
    });
  } catch (err) {
    console.error("GET /earnings error:", err);
    res.status(500).json({ message: "Failed to fetch earnings" });
  }
});

export default router;