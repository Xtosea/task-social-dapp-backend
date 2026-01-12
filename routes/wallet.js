import express from "express";
import User from "../models/User.js";

const router = express.Router();

router.get("/:address/earnings", async (req, res) => {
  const { address } = req.params;

  try {
    let user = await User.findOne({ wallet: address });

    if (!user) {
      return res.json({ totalEarnings: 0 });
    }

    res.json({ totalEarnings: user.totalEarnings });
  } catch (err) {
    console.error("Error fetching earnings:", err);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;