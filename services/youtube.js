// backend/services/youtube.js
import fetch from "node-fetch";
import dotenv from "dotenv";
dotenv.config();

/**
 * Use refresh token to obtain fresh access token
 */
export async function getAccessTokenFromRefresh(refreshToken) {
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID,
      client_secret: process.env.GOOGLE_CLIENT_SECRET,
      grant_type: "refresh_token",
      refresh_token: refreshToken,
    }),
  });
  const json = await res.json();
  if (json.error) throw new Error("Refresh token exchange failed");
  return json.access_token;
}

/**
 * Check whether the authenticated user (via accessToken or refreshToken) is subscribed to targetChannelId.
 *
 * - If you pass refreshToken, this function will exchange it for access token.
 */
export async function isSubscribedTo({ accessToken = null, refreshToken = null, targetChannelId }) {
  if (!accessToken && refreshToken) {
    accessToken = await getAccessTokenFromRefresh(refreshToken);
  }
  if (!accessToken) throw new Error("No access token available");

  const url = `https://www.googleapis.com/youtube/v3/subscriptions?part=snippet&forChannelId=${targetChannelId}&mine=true`;
  const res = await fetch(url, { headers: { Authorization: `Bearer ${accessToken}` } });
  const json = await res.json();
  if (json.error) {
    throw new Error("YouTube API error: " + JSON.stringify(json.error));
  }
  return Array.isArray(json.items) && json.items.length > 0;
}