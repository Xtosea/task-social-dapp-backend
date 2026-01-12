import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import rateLimit from 'express-rate-limit';

import tasksRoutes from './routes/tasks.js';

import adminRoutes from './routes/admin.js';
import oauthLinkRoutes from './routes/oauthLink.js';
import authRoutes from './routes/authRoutes.js';
import { verifyAdmin } from './middleware/authMiddleware.js';
import telegramRoutes from "./routes/telegram.js";
import googleRoutes from "./routes/google.js";
import bot from "./telegram/bot.js"; 
import walletRoutes from "./routes/wallet.js";
import userRoutes from "./routes/user.js";
import statsRoutes from "./routes/stats.js";

import accountRoute from "./routes/account.js";



dotenv.config();
const app = express();

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 200 }));

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI, { autoIndex: true })
  .then(() => console.log('MongoDB connected'))
  .catch((err) => { console.error('MongoDB error', err); process.exit(1); });

// Routes
app.use('/api/tasks', tasksRoutes);

app.use('/api/oauth', oauthLinkRoutes);
app.use('/api/admin/auth', authRoutes);        // login + verify
// All routes under /admin are protected
app.use('/api/admin', verifyAdmin, adminRoutes);
app.use("/api/telegram", telegramRoutes);
app.use("/api/google", googleRoutes);
app.get('/', (req, res) => res.send('TaskSocial Backend'));
// Use wallet routes
app.use("/api/wallet", walletRoutes);
app.use("/api/users", userRoutes);
// Start server
app.use("/api/stats", statsRoutes);



app.listen(5000, "0.0.0.0", () => {
  console.log("Backend running on 0.0.0.0:5000");
});