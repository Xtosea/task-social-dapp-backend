import express from "express";
import User from "../models/User.js";
import CompletedTask from "../models/CompletedTask.js";

const router = express.Router();

/* CREATE OR GET USER */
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
        upgradeHistory: [],
      });
    }

    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* GET USER PROFILE */
router.get("/:wallet", async (req, res) => {
  const { wallet } = req.params;

  try {
    const user = await User.findOne({ wallet });
    if (!user) return res.status(404).json({ message: "User not found" });

    res.json(user);
  } catch {
    res.status(500).json({ message: "Server error" });
  }
});

/* GET UPGRADE HISTORY */
router.get("/:wallet/upgrades", async (req, res) => {
  const { wallet } = req.params;

  try {
    const user = await User.findOne({ wallet });
    if (!user) return res.status(404).json({ message: "User not found" });

    res.json(user.upgradeHistory || []);
  } catch {
    res.status(500).json({ message: "Server error" });
  }
});

/* PROFILE UPGRADE */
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

    user.upgradeHistory.push({
      level,
      badgeName: ["Basic", "Basic", "Silver", "Gold", "Diamond"][level],
      cost: upgradeCost,
      date: new Date(),
    });

    await user.save();

    res.json({ message: "Upgrade successful", level: user.level });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;