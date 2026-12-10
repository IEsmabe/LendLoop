const User = require("../models/User");
const EmailVerification = require("../models/EmailVerification");

const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const nodemailer = require("nodemailer");
const crypto = require("crypto");

const generateToken = () => crypto.randomBytes(32).toString("hex");
const hashToken = (token) =>
  crypto.createHash("sha256").update(token).digest("hex");

const createEmailTransporter = () => {
  const emailUser = process.env.EMAIL_USER?.trim();
  const emailPassword = process.env.EMAIL_PASSWORD?.replace(/\s+/g, "");

  if (!emailUser || !emailPassword) {
    const error = new Error(
      "Email service is not configured. Set EMAIL_USER and EMAIL_PASSWORD on the backend."
    );
    error.code = "EMAIL_CONFIG_MISSING";
    throw error;
  }

  return nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: { user: emailUser, pass: emailPassword },
    connectionTimeout: 15000,
    greetingTimeout: 15000,
    socketTimeout: 20000
  });
};

const sendVerificationEmail = async (email, token) => {
  const clientUrl = process.env.CLIENT_URL?.trim()?.replace(/\/$/, "");
  if (!clientUrl) {
    const error = new Error("CLIENT_URL is not configured on the backend.");
    error.code = "EMAIL_CLIENT_URL_MISSING";
    throw error;
  }

  const verificationLink = new URL("/verify-email", clientUrl);
  verificationLink.searchParams.set("token", token);

  const transporter = createEmailTransporter();
  try {
    const result = await transporter.sendMail({
      from: { name: "LendLoop", address: process.env.EMAIL_USER.trim() },
      to: email,
      subject: "Verify Your LendLoop Account",
      text: [
        "Welcome to LendLoop!",
        "Please verify your ADNU email address using this link:",
        verificationLink.toString(),
        "This link expires in 15 minutes.",
        "If you did not register, you can ignore this email."
      ].join("\n\n"),
      html: `
        <div style="font-family:Arial,sans-serif;line-height:1.6;padding:24px;color:#17212b">
          <h2>Welcome to LendLoop!</h2>
          <p>Thank you for registering. Please verify your ADNU email address.</p>
          <p><a href="${verificationLink.toString()}" style="display:inline-block;background:#2563eb;color:#fff;padding:12px 20px;text-decoration:none;border-radius:6px">Verify My Email</a></p>
          <p>This verification link expires in 15 minutes.</p>
          <p>If you did not register, you can ignore this email.</p>
        </div>
      `
    });

    if (!result.accepted?.length) {
      throw new Error("The email provider did not accept the verification message.");
    }
    return result;
  } finally {
    transporter.close();
  }
};

const createVerificationRecord = async (user) => {
  const token = generateToken();
  await EmailVerification.deleteMany({ userId: user._id, verifiedAt: null });
  await EmailVerification.create({
    userId: user._id,
    tokenHash: hashToken(token),
    expiresAt: new Date(Date.now() + 15 * 60 * 1000)
  });
  return token;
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

  const token = await createVerificationRecord(user);
  let emailSent = true;
  try {
    await sendVerificationEmail(user.email, token);
  } catch (emailError) {
    emailSent = false;
    console.error("Verification email delivery failed:", {
      code: emailError.code,
      message: emailError.message
    });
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
    const error = new Error("This verification link is invalid or has expired. Request a new one.");
    error.statusCode = 400;
    throw error;
  }

  const user = await User.findById(verification.userId);
  if (!user) {
    const error = new Error("User account not found.");
    error.statusCode = 404;
    throw error;
  }

  if (!user.isEmailVerified) {
    user.isEmailVerified = true;
    await user.save();
  }

  verification.verifiedAt = new Date();
  await verification.save();
  return user;
};

const resendUserVerification = async (email) => {
  const user = await User.findOne({ email: email.trim().toLowerCase() });
  const genericResponse = {
    message: "If an eligible unverified account exists, a verification email has been sent."
  };

  if (!user || user.isEmailVerified) return genericResponse;

  const token = await createVerificationRecord(user);
  await sendVerificationEmail(user.email, token);
  return genericResponse;
};

const loginUser = async ({ email, password }) => {
  const user = await User.findOne({
    email: email.trim().toLowerCase()
  }).select("+password");

  if (!user || !(await bcrypt.compare(password, user.password))) {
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
    { id: user._id.toString(), role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "1d" }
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
