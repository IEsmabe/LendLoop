
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  createItem,
  getItems,
  getMyItems,
  getItemById,
  updateItem,
  deleteItem,
  searchItems
} = require("../controllers/itemController");

// Restrict listing management to students
const requireStudent = (req, res, next) => {
  if (req.user.role !== "STUDENT") {
    return res.status(403).json({
      message: "Only students can manage item listings."
    });
  }

  next();
};

// All item routes require authentication
router.use(protect);

// Search available items
router.get("/search", searchItems);

// Retrieve the signed-in student listings, including archived listings
router.get("/mine", requireStudent, getMyItems);

// Retrieve all available items
router.get("/", getItems);

// Create a listing
router.post("/", requireStudent, createItem);

// Retrieve an individual item
router.get("/:id", getItemById);

// Update an owned listing
router.put("/:id", requireStudent, updateItem);
router.patch("/:id", requireStudent, updateItem);

// Delete an owned listing
router.delete("/:id", requireStudent, deleteItem);

module.exports = router;