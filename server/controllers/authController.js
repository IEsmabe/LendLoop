const {
  registerUser,
  verifyUserEmail,
  resendUserVerification,
  loginUser,
  getUserById
} = require("../services/authServices");

// Register
const register = async (req, res) => {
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
    const emailRegex = /^[a-zA-Z0-9._%+-]+@adnu\.edu\.ph$/;

    if (!emailRegex.test(normalizedEmail)) {
      return res.status(400).json({
        message: "Only @adnu.edu.ph email addresses are allowed."
      });
    }

    const { user, emailSent } = await registerUser({ fullName, email, password });

    if (!emailSent) {
      return res.status(201).json({
        message: "Account created, but verification email could not be sent. Please use resend verification.",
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
    if (error.statusCode) {
      return res.status(error.statusCode).json({ message: error.message });
    }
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

// Verify Email
const verifyEmail = async (req, res) => {
  try {
    const { token } = req.body;

    if (typeof token !== "string" || !token) {
      return res.status(400).json({
        message: "Verification token is required."
      });
    }

    await verifyUserEmail(token);

    return res.json({
      message: "Email successfully verified! You can now log in."
    });

  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({ message: error.message });
    }

    console.error(error);
    return res.status(500).json({
      message: "Email verification failed."
    });
  }
};

// Resend Verification
const resendVerification = async (req, res) => {
  try {
    const { email } = req.body;

    if (typeof email !== "string" || !email.trim()) {
      return res.status(400).json({
        message: "Email is required."
      });
    }

    const response = await resendUserVerification(email);
    return res.json(response);

  } catch (error) {
    console.error("Resend verification failed:", error.message);
    return res.status(503).json({
      message: "We could not send the verification email right now. Please try again later or contact support."
    });
  }
};

// Login
const login = async (req, res) => {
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

    const { token, user } = await loginUser({ email, password });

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
    if (error.statusCode) {
      const responsePayload = { message: error.message };
      if (error.code) responsePayload.code = error.code;
      return res.status(error.statusCode).json(responsePayload);
    }

    console.error(error);
    return res.status(500).json({
      message: "Login failed."
    });
  }
};

// Get Current User
const getMe = async (req, res) => {
  try {
    const user = await getUserById(req.user.id);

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
    if (error.statusCode) {
      return res.status(error.statusCode).json({ message: error.message });
    }

    return res.status(500).json({
      message: "Unable to retrieve account."
    });
  }
};

module.exports = {
  register,
  login,
  verifyEmail,
  resendVerification,
  getMe
};
