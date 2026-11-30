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
app.use("/api/notifications", require("./routes/notificationRoutes"));
app.use("/api/borrow-requests", require("./routes/borrowRequestRoutes"));
app.use("/api/loans", require("./routes/loanRoutes"));
app.use("/api/rewards", require("./routes/rewardRoutes"));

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