import express from "express";
import User from "../models/User.js";
import CompletedTask from "../models/CompletedTask.js";

const router = express.Router();

// GET /api/stats/users -> total users
router.get("/users", async (req, res) => {
  try {
    const count = await User.countDocuments();
    res.json({ count });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/stats/tasks -> total completed tasks
router.get("/tasks", async (req, res) => {
  try {
    const count = await CompletedTask.countDocuments();
    res.json({ count });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/stats/tokens -> total tokens distributed
router.get("/tokens", async (req, res) => {
  try {
    const agg = await CompletedTask.aggregate([
      { $group: { _id: null, total: { $sum: "$points" } } }
    ]);
    res.json({ total: agg[0]?.total || 0 });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;