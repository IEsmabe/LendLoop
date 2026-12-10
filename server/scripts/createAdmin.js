require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const connectDB = require("../config/db");
const User = require("../models/User");

const INITIAL_ADMIN_EMAIL = "iesmabe@adnu.edu.ph";

const createAdmin = async () => {
  const fullName = process.env.ADMIN_NAME?.trim();
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const promoteExisting = process.env.ADMIN_PROMOTE_EXISTING === "true";

  if (!fullName || !email) {
    throw new Error("Set ADMIN_NAME and ADMIN_EMAIL before running this script.");
  }
  if (email !== INITIAL_ADMIN_EMAIL) {
    throw new Error("This initial setup script is restricted to the designated first-admin email.");
  }
  if (!/^[a-zA-Z0-9._%+-]+@adnu\.edu\.ph$/.test(email)) {
    throw new Error("Admin email must use the @adnu.edu.ph domain.");
  }
  if (fullName.length > 150) throw new Error("Admin name must not exceed 150 characters.");

  await connectDB();
  const existingUser = await User.findOne({ email });

  if (existingUser) {
    if (!promoteExisting) {
      throw new Error("This email already has an account. To authorize this exact account as the first admin, set ADMIN_PROMOTE_EXISTING=true and rerun this one-time script.");
    }
    existingUser.role = "ADMIN";
    existingUser.isEmailVerified = true;
    existingUser.accountStatus = "ACTIVE";
    await existingUser.save();
    console.log("Existing ADNU account was granted ADMIN access. Its current password was preserved.");
    return;
  }

  if (!password || password.length < 12) {
    throw new Error("For a new admin account, set ADMIN_PASSWORD to a password with at least 12 characters.");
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
};

createAdmin()
  .catch((error) => {
    console.error("Admin setup failed:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect().catch(() => {});
  });
