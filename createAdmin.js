import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import AdminUser from "./models/AdminUser.js";

dotenv.config();

async function createAdmin() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected to MongoDB");

    const username = "Xtosea";
    const password = "123456";

    const exists = await AdminUser.findOne({ username });
    if (exists) {
      console.log("Admin already exists!");
      process.exit(0);
    }

    const passwordHash = await bcrypt.hash(password, 10);

    await AdminUser.create({ username, passwordHash });
    console.log("Admin created successfully!");
    console.log("Username:", username);
    console.log("Password:", password);

    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

createAdmin();