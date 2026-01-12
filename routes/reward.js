import express from "express";
import Task from "../models/Task.js";
import User from "../models/User.js";
import { verifyTaskCompletion } from "../utils/taskVerifier.js";
import { rewardUser } from "../utils/rewardDistributor.js";

const router = express.Router();

/**
 * POST /reward/:taskId/:userId
 * Verify task completion and reward TST tokens
 */
router.post("/:taskId/:userId", async (req, res) => {
  try {
    const { taskId, userId } = req.params;

    const task = await Task.findById(taskId);
    if (!task) return res.status(404).json({ error: "Task not found" });

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ error: "User not found" });

    // Check if user already claimed this task
    if (task.claimedBy?.includes(user._id))
      return res.status(400).json({ error: "Task already claimed" });

    // Verify task completion
    const completed = await verifyTaskCompletion(task, user);
    if (!completed)
      return res.status(400).json({ error: "Task not completed yet" });

    // Reward user with TST tokens
    const tx = await rewardUser(user.wallet, task.points);

    // Mark task as claimed
    task.claimedBy = task.claimedBy || [];
    task.claimedBy.push(user._id);
    await task.save();

    res.json({
      message: "Reward sent!",
      txHash: tx.hash,
      taskId,
      userId,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;