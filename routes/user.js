import express from "express";
import User from "../models/User.js";
import CompletedTask from "../models/CompletedTask.js";

const router = express.Router();

/* =========================================
   CREATE OR GET USER
========================================= */
router.post("/", async (req, res) => {
  const { wallet, username } = req.body;

  try {
    if (!wallet)
      return res.status(400).json({ message: "Wallet address required" });

    let user = await User.findOne({ wallet });

    if (!user) {
      user = await User.create({
        wallet,
        username: username || "guest",
        level: 1,
        rewardTST: 0,
        tstBalance: 0,
        badge: "basic",
        upgradeHistory: [],
      });
    }

    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
/* =========================================
   GET UPGRADE HISTORY (MOST SPECIFIC)
========================================= */
router.get("/:wallet/upgrades", async (req, res) => {
  const { wallet } = req.params;
  const user = await User.findOne({ wallet });
  if (!user) return res.status(404).json({ message: "User not found" });
  res.json(user.upgradeHistory || []);
});

/* =========================================
   USER EARNINGS
========================================= */
router.get("/:wallet/earnings", async (req, res) => {
  const { wallet } = req.params;

  try {
    const user = await User.findOne({ wallet });
    if (!user) return res.status(404).json({ message: "User not found" });

    const tasks = await CompletedTask.find({ wallet });
    const totalEarned = tasks.reduce((sum, t) => sum + t.points, 0);

    res.json({
      wallet,
      totalEarned,
      completedTasks: tasks.length,
      history: tasks,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* =========================================
   GET USER PROFILE (MOST GENERIC → LAST)
========================================= */
router.get("/:wallet", async (req, res) => {
  const { wallet } = req.params;

  try {
    const user = await User.findOne({ wallet });
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

/* =========================================
   PROFILE UPGRADE (ONLY ONE)
========================================= */
router.post("/upgrade", async (req, res) => {
  const { wallet, level } = req.body;

  try {
    const user = await User.findOne({ wallet });
    if (!user) return res.status(404).json({ message: "User not found" });

    const costTable = { 2: 500, 3: 1500, 4: 3000 };
    const upgradeCost = costTable[level];

    if (!upgradeCost)
      return res.status(400).json({ message: "Invalid level" });

    if (user.level >= level)
      return res.status(400).json({ message: "Already at this level" });

    if (user.rewardTST < upgradeCost)
      return res.status(400).json({ message: "Not enough TST" });

    user.rewardTST -= upgradeCost;
    user.level = level;

    const badgeName =
      level === 2 ? "Silver" :
      level === 3 ? "Gold" :
      level === 4 ? "Diamond" : "Basic";

    user.upgradeHistory.push({
      level,
      badgeName,
      cost: upgradeCost,
      date: new Date(),
    });

    await user.save();

    res.json({
      message: "Upgrade successful",
      newLevel: user.level,
      balance: user.rewardTST,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;