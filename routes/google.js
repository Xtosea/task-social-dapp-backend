import express from "express";
import axios from "axios";
import jwt from "jsonwebtoken";

const router = express.Router();

// Google OAuth callback
router.post("/callback", async (req, res) => {
  try {
    const { code } = req.body;

    if (!code) {
      return res.status(400).json({ message: "Missing authorization code" });
    }

    // Exchange Google auth code for access token
    const tokenRes = await axios.post("https://oauth2.googleapis.com/token", {
      code,
      client_id: process.env.GOOGLE_CLIENT_ID,
      client_secret: process.env.GOOGLE_CLIENT_SECRET,
      redirect_uri: process.env.GOOGLE_REDIRECT_URI,
      grant_type: "authorization_code",
    });

    const { access_token } = tokenRes.data;

    // Fetch user profile
    const profileRes = await axios.get(
      "https://www.googleapis.com/oauth2/v2/userinfo",
      { headers: { Authorization: `Bearer ${access_token}` } }
    );

    const profile = profileRes.data;

    // Sign JWT for frontend
    const token = jwt.sign(
      {
        email: profile.email,
        name: profile.name,
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({ token, user: profile });
  } catch (err) {
    console.error("Google OAuth Error:", err.response?.data || err.message);
    res.status(500).json({ message: "Google authentication failed" });
  }
});

export default router;