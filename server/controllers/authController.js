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
  const verificationLink =
    `${process.env.CLIENT_URL}/verify-email?token=${token}`;

  await transporter.sendMail({
    from: `"LendLoop" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: "Verify Your LendLoop Account",
    html: `
      <div style="font-family: Arial; padding: 20px;">
        <h2>Welcome to LendLoop!</h2>

        <p>
          Thank you for registering.
          Please verify your ADNU email address.
        </p>

        <a href="${verificationLink}"
           style="
             background: #2563eb;
             color: white;
             padding: 12px 20px;
             text-decoration: none;
             border-radius: 6px;
           ">
          Verify My Email
        </a>

        <p>This verification link expires in 15 minutes.</p>

        <p>If you did not register, you can ignore this email.</p>
      </div>
    `
  });
};

// REGISTER
exports.register = async (req, res) => {
  try {
    const { fullName, email, password } = req.body;

    if (
      typeof fullName !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string" ||
      !fullName.trim() ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        message: "Please complete all required fields."
      });
    }

    if (fullName.trim().length > 150) {
      return res.status(400).json({
        message: "Full name must not exceed 150 characters."
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must contain at least 8 characters."
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const emailRegex =
      /^[a-zA-Z0-9._%+-]+@adnu\.edu\.ph$/;

    if (!emailRegex.test(normalizedEmail)) {
      return res.status(400).json({
        message: "Only @adnu.edu.ph email addresses are allowed."
      });
    }

    const existingUser = await User.findOne({
      email: normalizedEmail
    });

    if (existingUser) {
      return res.status(409).json({
        message: "Email is already registered."
      });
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

    try {
      await sendVerificationEmail(user.email, token);
    } catch (emailError) {
      console.error("Email delivery failed:", emailError.message);

      return res.status(201).json({
        message:
          "Account created, but verification email could not be sent. Please use resend verification.",
        emailSent: false,
        email: user.email
      });
    }

    return res.status(201).json({
      message: "Registration successful! Check your email.",
      emailSent: true,
      email: user.email
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "Email is already registered."
      });
    }

    console.error(error);

    return res.status(500).json({
      message: "Registration failed."
    });
  }
};

// VERIFY EMAIL
exports.verifyEmail = async (req, res) => {
  try {
    const { token } = req.body;

    if (typeof token !== "string" || !token) {
      return res.status(400).json({
        message: "Verification token is required."
      });
    }

    const tokenHash = hashToken(token);

    const verification = await EmailVerification.findOne({
      tokenHash,
      expiresAt: { $gt: new Date() },
      verifiedAt: null
    });

    if (!verification) {
      return res.status(400).json({
        message: "Invalid or expired verification link."
      });
    }

    const user = await User.findById(verification.userId);

    if (!user) {
      return res.status(404).json({
        message: "User account not found."
      });
    }

    if (user.isEmailVerified) {
      return res.status(400).json({
        message: "Email has already been verified."
      });
    }

    user.isEmailVerified = true;
    await user.save();

    verification.verifiedAt = new Date();
    await verification.save();

    return res.json({
      message: "Email successfully verified! You can now log in."
    });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Email verification failed."
    });
  }
};

// RESEND VERIFICATION
exports.resendVerification = async (req, res) => {
  try {
    const { email } = req.body;

    if (typeof email !== "string" || !email.trim()) {
      return res.status(400).json({
        message: "Email is required."
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase()
    });

    // Use a generic response to avoid exposing account existence.
    const genericResponse = {
      message: "If an eligible unverified account exists, a verification email will be sent."
    };

    if (!user || user.isEmailVerified) {
      return res.json(genericResponse);
    }

    const token = generateToken();

    await EmailVerification.deleteMany({
      userId: user._id
    });

    await EmailVerification.create({
      userId: user._id,
      tokenHash: hashToken(token),
      expiresAt: new Date(Date.now() + 15 * 60 * 1000)
    });

    await sendVerificationEmail(user.email, token);

    return res.json(genericResponse);

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Unable to resend verification email."
    });
  }
};

// LOGIN
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        message: "Email and password are required."
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase()
    }).select("+password");

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password."
      });
    }

    const passwordMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!passwordMatch) {
      return res.status(401).json({
        message: "Invalid email or password."
      });
    }

    if (!user.isEmailVerified) {
      return res.status(403).json({
        message: "Please verify your university email first.",
        code: "EMAIL_NOT_VERIFIED"
      });
    }

    if (user.accountStatus !== "ACTIVE") {
      return res.status(403).json({
        message: "Your account is not active."
      });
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

    return res.json({
      message: "Login successful!",
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Login failed."
    });
  }
};

// GET CURRENT USER
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        message: "User not found."
      });
    }

    return res.json({
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        isEmailVerified: user.isEmailVerified,
        accountStatus: user.accountStatus
      }
    });

  } catch (error) {
    return res.status(500).json({
      message: "Unable to retrieve account."
    });
  }
};