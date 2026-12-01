require("dotenv").config();

const express = require("express");
const cors = require("cors");

const connectDB = require("./config/db");

const app = express();

app.use(cors({
  origin: process.env.CLIENT_URL,
  credentials: true
}));

app.use(express.json({ limit: "10kb" }));

app.get("/", (req, res) => {
  res.json({
    message: "Welcome to LendLoop API!",
    status: "Running"
  });
});

app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/items", require("./routes/itemRoutes"));
app.use("/api/borrow-requests", require("./routes/borrowRequest"));
app.use("/api/chats", require("./routes/chatRoutes"));
app.use("/api/notifications", require("./routes/notificationRoutes"));
app.use("/api/credit-score", require("./routes/creditScoreRoutes"));
app.use("/api/rewards", require("./routes/rewardRoutes"));
app.use("/api/reports", require("./routes/reportRoutes"));

// Return a consistent JSON response for unknown API routes.
app.use((req, res) => {
  res.status(404).json({
    message: `Route not found: ${req.method} ${req.originalUrl}`
  });
});

// Centralized handling for malformed JSON, oversized requests, and unexpected errors.
app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);

  if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
    return res.status(400).json({ message: "Invalid JSON in request body. Please check the submitted data." });
  }

  if (error.type === "entity.too.large") {
    return res.status(413).json({ message: "The submitted data is too large." });
  }

  console.error("Unhandled API error:", error);
  return res.status(500).json({ message: "An unexpected server error occurred. Please try again later." });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is missing.");
  }

  await connectDB();

  app.listen(PORT, () => {
    console.log(`LendLoop API running on port ${PORT}`);
  });
};

startServer().catch((error) => {
  console.error("Server startup failed:", error);
  process.exit(1);
});
