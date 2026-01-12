// backend/routes/oauthLink.js
import express from 'express';
import User from '../models/User.js';
import { ethers } from 'ethers';

const router = express.Router();

// Expect body: { wallet, channelId, signature }
// The message format must match exactly what the frontend signed.
router.post('/link', async (req, res) => {
  try {
    const { wallet, channelId, signature } = req.body;
    if (!wallet || !channelId || !signature) return res.status(400).json({ error: 'missing' });

    const message = `LinkYouTubeChannel:${channelId}`;
    // Recover address
    const recovered = ethers.verifyMessage(message, signature);
    if (recovered.toLowerCase() !== wallet.toLowerCase()) return res.status(401).json({ error: 'signature mismatch' });

    // Upsert user
    let user = await User.findOne({ wallet: wallet.toLowerCase() });
    if (!user) {
      user = new User({ wallet: wallet.toLowerCase(), youtube: { channelId } });
    } else {
      user.youtube = { ...user.youtube, channelId };
    }
    await user.save();
    return res.json({ success: true, wallet: user.wallet, channelId });
  } catch (err) {
    console.error('link error', err);
    return res.status(500).json({ error: 'server error' });
  }
});

export default router;