const express = require("express");
const mongoose = require("mongoose");
const protect = require("../middleware/authMiddleware");
const BorrowRequest = require("../models/BorrowRequest");
const Item = require("../models/Item");

const router = express.Router();
router.use(protect);

// Submit a borrowing request for an available item.
router.post("/", async (req, res) => {
  try {
    const { itemId, borrowDate, returnDate } = req.body;
    if (!mongoose.isValidObjectId(itemId) || !borrowDate || !returnDate) {
      return res.status(400).json({ message: "A valid item, borrow date, and return date are required." });
    }

    const start = new Date(borrowDate);
    const end = new Date(returnDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) ||
        start < today || end <= start) {
      return res.status(400).json({ message: "Choose valid dates. The return date must be after the borrow date." });
    }

    const item = await Item.findOne({ _id: itemId, status: "AVAILABLE" });
    if (!item) return res.status(404).json({ message: "This item is no longer available." });
    if (String(item.owner) === String(req.user.id)) {
      return res.status(400).json({ message: "You cannot request to borrow your own item." });
    }

    const existing = await BorrowRequest.findOne({
      borrower: req.user.id, item: itemId, status: "PENDING"
    });
    if (existing) return res.status(409).json({ message: "You already have a pending request for this item." });

    const request = await BorrowRequest.create({
      borrower: req.user.id, owner: item.owner, item: item._id,
      borrowDate: start, returnDate: end
    });
    await request.populate([{ path: "borrower", select: "fullName email" }, { path: "owner", select: "fullName" }, { path: "item", select: "title category dailyRate" }]);
    return res.status(201).json({ message: "Borrowing request submitted successfully.", request });
  } catch (error) {
    console.error("Create borrowing request error:", error);
    return res.status(500).json({ message: "Unable to submit borrowing request." });
  }
});

// A student can view requests they sent or received.
router.get("/", async (req, res) => {
  try {
    const requests = await BorrowRequest.find({
      $or: [{ borrower: req.user.id }, { owner: req.user.id }]
    }).populate("borrower", "fullName email").populate("owner", "fullName")
      .populate("item", "title category dailyRate").sort({ createdAt: -1 });
    return res.json({ requests });
  } catch (error) {
    console.error("Get borrowing requests error:", error);
    return res.status(500).json({ message: "Unable to retrieve borrowing requests." });
  }
});

module.exports = router;
