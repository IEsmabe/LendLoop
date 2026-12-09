const express = require("express");
const mongoose = require("mongoose");
const protect = require("../middleware/authMiddleware");
const BorrowRequest = require("../models/BorrowRequest");
const Item = require("../models/Item");
const Notification = require("../models/Notification");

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
    try {
      await Notification.create({
        recipient: item.owner,
        actor: req.user.id,
        type: "BORROW_REQUEST",
        title: "New borrowing request",
        message: "A student requested to borrow " + item.title + ".",
        relatedEntity: { entityType: "BORROW_REQUEST", entityId: request._id }
      });
    } catch (notificationError) {
      console.error("Borrow request notification failed:", notificationError);
    }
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

// Only the listing owner can approve or reject a pending request.
router.patch("/:requestId/status", async (req, res) => {
  let reservedItemId = null;
  try {
    const { requestId } = req.params;
    const { status } = req.body || {};
    if (!mongoose.isValidObjectId(requestId)) {
      return res.status(400).json({ message: "Invalid borrowing request ID." });
    }
    if (!["APPROVED", "REJECTED"].includes(status)) {
      return res.status(400).json({ message: "Choose APPROVED or REJECTED as the request status." });
    }

    const request = await BorrowRequest.findOne({
      _id: requestId,
      owner: req.user.id,
      status: "PENDING"
    });
    if (!request) {
      const existing = await BorrowRequest.findById(requestId);
      if (!existing) return res.status(404).json({ message: "Borrowing request not found." });
      if (String(existing.owner) !== String(req.user.id)) {
        return res.status(403).json({ message: "Only the item owner can manage this request." });
      }
      return res.status(409).json({ message: "This borrowing request has already been processed." });
    }

    if (status === "APPROVED") {
      // Reserve the item atomically so two pending requests cannot both be approved.
      const reservation = await Item.updateOne(
        { _id: request.item, owner: req.user.id, status: "AVAILABLE" },
        { $set: { status: "UNAVAILABLE" } }
      );
      if (reservation.modifiedCount !== 1) {
        return res.status(409).json({ message: "This item is no longer available to approve." });
      }
      reservedItemId = request.item;
    }

    const updated = await BorrowRequest.findOneAndUpdate(
      { _id: requestId, owner: req.user.id, status: "PENDING" },
      { $set: { status } },
      { new: true, runValidators: true }
    );

    if (!updated) {
      if (reservedItemId) await Item.updateOne({ _id: reservedItemId, owner: req.user.id, status: "UNAVAILABLE" }, { $set: { status: "AVAILABLE" } });
      return res.status(409).json({ message: "This borrowing request has already been processed." });
    }

    if (status === "APPROVED") {
      // Once an item is approved, other pending requests for it can no longer be fulfilled.
      await BorrowRequest.updateMany(
        { item: request.item, _id: { $ne: requestId }, status: "PENDING" },
        { $set: { status: "REJECTED" } }
      );
    }

    const itemForNotification = await Item.findById(request.item).select("title");
    try {
      await Notification.create({
        recipient: request.borrower,
        actor: req.user.id,
        type: status === "APPROVED" ? "REQUEST_APPROVED" : "REQUEST_REJECTED",
        title: status === "APPROVED" ? "Borrowing request approved" : "Borrowing request rejected",
        message: "Your request to borrow " + (itemForNotification?.title || "the item") + (status === "APPROVED" ? " was approved." : " was rejected."),
        relatedEntity: { entityType: "BORROW_REQUEST", entityId: request._id }
      });
    } catch (notificationError) {
      console.error("Borrow request status notification failed:", notificationError);
    }
    await updated.populate([{ path: "borrower", select: "fullName email" }, { path: "owner", select: "fullName" }, { path: "item", select: "title category dailyRate" }]);
    return res.json({ message: status === "APPROVED" ? "Borrowing request approved." : "Borrowing request rejected.", request: updated });
  } catch (error) {
    if (reservedItemId) {
      await Item.updateOne({ _id: reservedItemId, owner: req.user.id, status: "UNAVAILABLE" }, { $set: { status: "AVAILABLE" } }).catch(() => {});
    }
    console.error("Update borrowing request error:", error);
    return res.status(500).json({ message: "Unable to update the borrowing request." });
  }
});

module.exports = router;
