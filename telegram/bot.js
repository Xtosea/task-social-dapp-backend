// backend/telegram/bot.js
import { Telegraf } from "telegraf";
import Verification from "../models/Verification.js";
import fetch from "node-fetch";

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const CHANNEL_ID = process.env.TELEGRAM_CHANNEL_ID; // e.g. @yourchannel or -10012345
const BACKEND_VERIFY_URL = `${process.env.BACKEND_URL?.replace(/\/$/, "") || ""}/api/telegram/confirm`;

if (!BOT_TOKEN) {
  console.warn("TELEGRAM_BOT_TOKEN not set — Telegram bot will not start.");
}

let bot;
if (BOT_TOKEN) {
  bot = new Telegraf(BOT_TOKEN);

  bot.start(async (ctx) => {
    try {
      const payload = ctx.startPayload; // deep-link token
      if (!payload) return ctx.reply("Please open the verification link from the app.");

      const v = await Verification.findOne({ token: payload });
      if (!v) return ctx.reply("Invalid or expired verification token.");

      if (v.used || v.expiresAt < Date.now()) {
        return ctx.reply("Token expired or already used.");
      }

      // Check membership in target channel/group
      try {
        const member = await ctx.telegram.getChatMember(CHANNEL_ID, ctx.from.id);
        const status = member?.status || "";
        const ok = ["member", "creator", "administrator"].includes(status);
        if (!ok) {
          return ctx.reply(`You are not a member of ${CHANNEL_ID}. Please join and re-click the verification link.`);
        }
      } catch (err) {
        console.error("getChatMember error:", err);
        return ctx.reply("Could not check membership. Ensure the bot has permission to view members.");
      }

      // mark used
      v.used = true;
      v.tgUserId = ctx.from.id;
      await v.save();

      // Notify backend (protected endpoint) to finalize verification/reward
      if (BACKEND_VERIFY_URL && process.env.ADMIN_API_KEY) {
        await fetch(BACKEND_VERIFY_URL, {
          method: "POST",
          headers: {
            "content-type": "application/json",
            "x-admin-key": process.env.ADMIN_API_KEY,
          },
          body: JSON.stringify({ token: payload, tgUserId: ctx.from.id, tgUsername: ctx.from.username }),
        }).catch((e) => {
          console.error("Failed to call backend confirm:", e);
        });
      }

      return ctx.reply("✅ Verified! You are a member — reward will be processed.");
    } catch (err) {
      console.error("bot.start handler error:", err);
      return ctx.reply("An internal error occurred. Try again later.");
    }
  });

  // Launch when module is imported (server.js should import this file)
  bot.launch().then(() => console.log("Telegram bot launched")).catch((e) => console.error("Bot launch failed:", e));

  // graceful stop (handled in server shutdown if desired)
  process.once("SIGINT", () => bot.stop("SIGINT"));
  process.once("SIGTERM", () => bot.stop("SIGTERM"));
}

export default bot;