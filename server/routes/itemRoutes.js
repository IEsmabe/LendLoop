const express = require("express");
const { apiResponse } = require("../utils/apiResponse");
const { STATUS_CODES } = require("../constants/statusCodes");

const router = express.Router();

// Temporary in-memory storage. Replace with a MongoDB model before production.
let items = [{ id: "1", name: "Macbook" }];

// See all available items
router.get("/", (req, res) => {
  return apiResponse(
    res,
    STATUS_CODES.OK,
    true,
    "List of items retrieved successfully",
    items
  );
});

// Find an item using its ID
router.get("/:id", (req, res) => {
  const item = items.find((entry) => entry.id === req.params.id);

  if (!item) {
    return apiResponse(
      res,
      STATUS_CODES.NOT_FOUND,
      false,
      "Item not found"
    );
  }

  return apiResponse(
    res,
    STATUS_CODES.OK,
    true,
    "Item retrieved successfully",
    item
  );
});

// List an item to lend
router.post("/", (req, res) => {
  const { name } = req.body;

  if (typeof name !== "string" || !name.trim()) {
    return apiResponse(
      res,
      STATUS_CODES.BAD_REQUEST,
      false,
      "A valid item name is required"
    );
  }

  const newItem = {
    id: String(items.length + 1),
    name: name.trim()
  };

  items.push(newItem);

  return apiResponse(
    res,
    STATUS_CODES.CREATED,
    true,
    "Item listed successfully",
    newItem
  );
});

// Delete a listed item
router.delete("/:id", (req, res) => {
  const itemIndex = items.findIndex((entry) => entry.id === req.params.id);

  if (itemIndex === -1) {
    return apiResponse(
      res,
      STATUS_CODES.NOT_FOUND,
      false,
      "Item not found or does not exist"
    );
  }

  const [deletedItem] = items.splice(itemIndex, 1);

  return apiResponse(
    res,
    STATUS_CODES.OK,
    true,
    "Item deleted successfully",
    deletedItem
  );
});

module.exports = router;
