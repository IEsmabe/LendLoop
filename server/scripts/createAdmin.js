require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const connectDB = require("../config/db");
const User = require("../models/User");

const createAdmin = async () => {
  const fullName = process.env.ADMIN_NAME?.trim();
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!fullName || !email || !password) {
    throw new Error("Set ADMIN_NAME, ADMIN_EMAIL, and ADMIN_PASSWORD before running this script.");
  }

  if (!/^[a-zA-Z0-9._%+-]+@adnu\\.edu\\.ph$/.test(email)) {
    throw new Error("Admin email must use the @adnu.edu.ph domain.");
  }

  if (fullName.length > 150) {
    throw new Error("Admin name must not exceed 150 characters.");
  }

  if (password.length < 12) {
    throw new Error("Admin password must contain at least 12 characters.");
  }

  await connectDB();

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new Error("An account with this email already exists. No changes were made. Use a new, unused admin email or handle the existing account through a separately authorized process.");
  }

  const hashedPassword = await bcrypt.hash(password, 12);
  await User.create({
    fullName,
    email,
    password: hashedPassword,
    role: "ADMIN",
    isEmailVerified: true,
    accountStatus: "ACTIVE"
  });

  console.log("Administrator account created successfully.");
  console.log("You can now sign in using the Admin Login option.");
};

createAdmin()
  .catch((error) => {
    console.error("Admin setup failed:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect().catch(() => {});
  });
