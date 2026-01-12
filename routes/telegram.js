// backend/routes/telegram.js
import express from "express";
import crypto from "crypto";
import Verification from "../models/Verification.js";
import { rewardUser, rewardUserOnChain } from "../services/rewardDistributor.js"; // both off-chain & on-chain

const router = express.Router();

/**
 * POST /telegram/create
 * Body: { wallet }
 * Returns: { token, link }
 */
router.post("/create", async (req, res) => {
  const { wallet } = req.body;
  if (!wallet) return res.status(400).json({ error: "wallet required" });

  const token = crypto.randomBytes(20).toString("hex");
  const expiresAt = Date.now() + 1000 * 60 * 15; // 15 minutes

  await Verification.create({ token, wallet, expiresAt, used: false });

  const botUsername = process.env.TELEGRAM_BOT_USERNAME;
  if (!botUsername) {
    return res.status(500).json({ error: "TELEGRAM_BOT_USERNAME not configured" });
  }

  const link = `https://t.me/${botUsername}?start=${token}`;
  return res.json({ token, link });
});

/**
 * POST /telegram/confirm
 * Called by bot when verification succeeds (protected by ADMIN_API_KEY header)
 * Body: { token, tgUserId, tgUsername }
 */
router.post("/confirm", async (req, res) => {
  try {
    const key = req.header("x-admin-key");
    if (!key || key !== process.env.ADMIN_API_KEY) return res.status(401).send("Unauthorized");

    const { token, tgUserId, tgUsername } = req.body;
    if (!token) return res.status(400).send("token required");

    const v = await Verification.findOne({ token });
    if (!v) return res.status(404).send("Invalid token");
    if (v.used) return res.status(400).send("Token already used");
    if (v.expiresAt < Date.now()) return res.status(400).send("Token expired");

    // mark verification as used
    v.used = true;
    v.tgUserId = tgUserId || v.tgUserId;
    v.tgUsername = tgUsername || v.tgUsername;
    await v.save();

    // ----------------------------
    // Automatic reward logic
    // ----------------------------
    const REWARD_POINTS = 5; // points for Telegram verification
    const USE_ON_CHAIN = true; // toggle this to false if you want off-chain logging

    if (USE_ON_CHAIN) {
      await rewardUserOnChain(v.wallet, REWARD_POINTS);
    } else {
      await rewardUser(v.wallet, REWARD_POINTS);
    }

    return res.json({ ok: true, rewarded: REWARD_POINTS });
  } catch (err) {
    console.error("Telegram /confirm error:", err);
    return res.status(500).json({ error: "Server error" });
  }
});

export default router;