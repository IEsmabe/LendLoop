const User = require("../models/User");
const EmailVerification = require("../models/EmailVerification");

const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const nodemailer = require("nodemailer");
const crypto = require("crypto");

// Email configuration
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD
  }
});

// Generate verification token
const generateToken = () => {
  return crypto.randomBytes(32).toString("hex");
};

// Hash verification token
const hashToken = (token) => {
  return crypto.createHash("sha256").update(token).digest("hex");
};

// Send verification email
const sendVerificationEmail = async (email, token) => {
  const verificationLink = `${process.env.CLIENT_URL}/verify-email?token=${token}`;

  await transporter.sendMail({
    from: `"LendLoop" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: "Verify Your LendLoop Account",
    html: `
      <div style="font-family: Arial; padding: 20px;">
        <h2>Welcome to LendLoop!</h2>
        <p>Thank you for registering. Please verify your ADNU email address.</p>
        <a href="${verificationLink}" style="background: #2563eb; color: white; padding: 12px 20px; text-decoration: none; border-radius: 6px;">
          Verify My Email
        </a>
        <p>This verification link expires in 15 minutes.</p>
        <p>If you did not register, you can ignore this email.</p>
      </div>
    `
  });
};

const registerUser = async ({ fullName, email, password }) => {
  const normalizedEmail = email.trim().toLowerCase();

  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) {
    const error = new Error("Email is already registered.");
    error.statusCode = 409;
    throw error;
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  const user = await User.create({
    fullName: fullName.trim(),
    email: normalizedEmail,
    password: hashedPassword
  });

  const token = generateToken();
  const tokenHash = hashToken(token);

  await EmailVerification.create({
    userId: user._id,
    tokenHash,
    expiresAt: new Date(Date.now() + 15 * 60 * 1000)
  });

  let emailSent = true;
  try {
    await sendVerificationEmail(user.email, token);
  } catch (emailError) {
    console.error("Email delivery failed:", emailError.message);
    emailSent = false;
  }

  return { user, emailSent };
};

const verifyUserEmail = async (token) => {
  const tokenHash = hashToken(token);

  const verification = await EmailVerification.findOne({
    tokenHash,
    expiresAt: { $gt: new Date() },
    verifiedAt: null
  });

  if (!verification) {
    const error = new Error("Invalid or expired verification link.");
    error.statusCode = 400;
    throw error;
  }

  const user = await User.findById(verification.userId);
  if (!user) {
    const error = new Error("User account not found.");
    error.statusCode = 404;
    throw error;
  }

  if (user.isEmailVerified) {
    const error = new Error("Email has already been verified.");
    error.statusCode = 400;
    throw error;
  }

  user.isEmailVerified = true;
  await user.save();

  verification.verifiedAt = new Date();
  await verification.save();

  return user;
};

const resendUserVerification = async (email) => {
  const user = await User.findOne({
    email: email.trim().toLowerCase()
  });

  const genericResponse = {
    message: "If an eligible unverified account exists, a verification email will be sent."
  };

  if (!user || user.isEmailVerified) {
    return genericResponse;
  }

  const token = generateToken();

  await EmailVerification.deleteMany({ userId: user._id });

  await EmailVerification.create({
    userId: user._id,
    tokenHash: hashToken(token),
    expiresAt: new Date(Date.now() + 15 * 60 * 1000)
  });

  await sendVerificationEmail(user.email, token);

  return genericResponse;
};

const loginUser = async ({ email, password }) => {
  const user = await User.findOne({
    email: email.trim().toLowerCase()
  }).select("+password");

  if (!user) {
    const error = new Error("Invalid email or password.");
    error.statusCode = 401;
    throw error;
  }

  const passwordMatch = await bcrypt.compare(password, user.password);
  if (!passwordMatch) {
    const error = new Error("Invalid email or password.");
    error.statusCode = 401;
    throw error;
  }

  if (!user.isEmailVerified) {
    const error = new Error("Please verify your university email first.");
    error.statusCode = 403;
    error.code = "EMAIL_NOT_VERIFIED";
    throw error;
  }

  if (user.accountStatus !== "ACTIVE") {
    const error = new Error("Your account is not active.");
    error.statusCode = 403;
    throw error;
  }

  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not configured.");
  }

  const token = jwt.sign(
    {
      id: user._id.toString(),
      role: user.role
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "1d"
    }
  );

  return { token, user };
};

const getUserById = async (userId) => {
  const user = await User.findById(userId);

  if (!user) {
    const error = new Error("User not found.");
    error.statusCode = 404;
    throw error;
  }

  return user;
};

module.exports = {
  registerUser,
  verifyUserEmail,
  resendUserVerification,
  loginUser,
  getUserById
};