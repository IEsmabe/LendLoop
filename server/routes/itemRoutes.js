const express = require("express");
const router = express.Router();
const protect = require("../middleware/authMiddleware");

const {
  createItem,
  getItems,
  getItemById,
  updateItem,
  deleteItem,
  searchItems
} = require("../controllers/itemController");

// All item routes require authentication
router.use(protect);

router.get("/search", searchItems);
router.get("/", getItems);

router.post("/", createItem);

router.get("/:id", getItemById);

router.put("/:id", updateItem);
router.patch("/:id", updateItem);

router.delete("/:id", deleteItem);

module.exports = router;