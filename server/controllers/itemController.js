
const mongoose = require("mongoose");
const Item = require("../models/Item");
const BorrowRequest = require("../models/BorrowRequest");

// Allowed item fields
const allowedConditions = [
  "NEW",
  "LIKE_NEW",
  "GOOD",
  "FAIR"
];

const allowedStatuses = [
  "AVAILABLE",
  "UNAVAILABLE"
];

const createItem = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      condition,
      dailyRate
    } = req.body;

    if (
      typeof title !== "string" ||
      typeof description !== "string" ||
      typeof category !== "string" ||
      typeof condition !== "string" ||
      title.trim().length < 3 ||
      title.trim().length > 100 ||
      description.trim().length < 10 ||
      description.trim().length > 2000 ||
      !category.trim() ||
      category.trim().length > 50
    ) {
      return res.status(400).json({
        message: "Please provide valid item information."
      });
    }

    if (!allowedConditions.includes(condition)) {
      return res.status(400).json({
        message: "Invalid item condition."
      });
    }

    if (
      typeof dailyRate !== "number" ||
      !Number.isFinite(dailyRate) ||
      dailyRate < 0
    ) {
      return res.status(400).json({
        message: "Daily rate must be a valid non-negative number."
      });
    }

    const item = await Item.create({
      owner: req.user.id,
      title: title.trim(),
      description: description.trim(),
      category: category.trim(),
      condition,
      dailyRate
    });

    return res.status(201).json({
      message: "Item listing created successfully.",
      item
    });

  } catch (error) {
    console.error("Create item error:", error);

    return res.status(500).json({
      message: "Unable to create item listing."
    });
  }
};

const getItems = async (req, res) => {
  try {
    const page = Number(req.query.page || 1);
    const limit = Number(req.query.limit || 10);

    if (
      !Number.isInteger(page) ||
      !Number.isInteger(limit) ||
      page < 1 ||
      limit < 1 ||
      limit > 50
    ) {
      return res.status(400).json({
        message: "Invalid pagination parameters."
      });
    }

    const skip = (page - 1) * limit;

    const filter = {
      status: "AVAILABLE"
    };

    const [items, totalItems] = await Promise.all([
      Item.find(filter)
        .populate("owner", "fullName")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),

      Item.countDocuments(filter)
    ]);

    return res.json({
      message: "Items retrieved successfully.",
      items,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalItems / limit),
        totalItems,
        limit
      }
    });

  } catch (error) {
    console.error("Get items error:", error);

    return res.status(500).json({
      message: "Unable to retrieve items."
    });
  }
};

const getMyItems = async (req, res) => {
  try {
    const items = await Item.find({ owner: req.user.id }).sort({ updatedAt: -1 });
    return res.json({ message: "Your listings were retrieved successfully.", items });
  } catch (error) {
    console.error("Get my listings error:", error);
    return res.status(500).json({ message: "Unable to retrieve your listings." });
  }
};

const getItemById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid item ID."
      });
    }

    const item = await Item.findOne({
      _id: id,
      status: "AVAILABLE"
    }).populate("owner", "fullName");

    if (!item) {
      return res.status(404).json({
        message: "Item not found or unavailable."
      });
    }

    return res.json({
      message: "Item retrieved successfully.",
      item
    });

  } catch (error) {
    console.error("Get item error:", error);

    return res.status(500).json({
      message: "Unable to retrieve item."
    });
  }
};

const updateItem = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid item ID."
      });
    }

    const allowedFields = [
      "title",
      "description",
      "category",
      "condition",
      "dailyRate",
      "status"
    ];

    const updates = Object.keys(req.body);

    if (
      updates.length === 0 ||
      updates.some(field => !allowedFields.includes(field))
    ) {
      return res.status(400).json({
        message: "Invalid or empty update fields."
      });
    }

    const {
      title,
      description,
      category,
      condition,
      dailyRate,
      status
    } = req.body;

    if (
      title !== undefined &&
      (typeof title !== "string" ||
        title.trim().length < 3 ||
        title.trim().length > 100)
    ) {
      return res.status(400).json({
        message: "Title must be between 3 and 100 characters."
      });
    }

    if (
      description !== undefined &&
      (typeof description !== "string" ||
        description.trim().length < 10 ||
        description.trim().length > 2000)
    ) {
      return res.status(400).json({
        message: "Description must be between 10 and 2000 characters."
      });
    }

    if (
      category !== undefined &&
      (typeof category !== "string" ||
        !category.trim() ||
        category.trim().length > 50)
    ) {
      return res.status(400).json({
        message: "Please provide a valid category."
      });
    }

    if (
      condition !== undefined &&
      !allowedConditions.includes(condition)
    ) {
      return res.status(400).json({
        message: "Invalid item condition."
      });
    }

    if (
      dailyRate !== undefined &&
      (typeof dailyRate !== "number" ||
        !Number.isFinite(dailyRate) ||
        dailyRate < 0)
    ) {
      return res.status(400).json({
        message: "Daily rate must be a valid non-negative number."
      });
    }

    if (
      status !== undefined &&
      !allowedStatuses.includes(status)
    ) {
      return res.status(400).json({
        message: "Invalid item status."
      });
    }

    // Normalize string fields
    if (title !== undefined) {
      req.body.title = title.trim();
    }

    if (description !== undefined) {
      req.body.description = description.trim();
    }

    if (category !== undefined) {
      req.body.category = category.trim();
    }

    // Ownership is checked directly in the database query.
    const item = await Item.findOneAndUpdate(
      {
        _id: id,
        owner: req.user.id,
        status: { $ne: "ARCHIVED" }
      },
      { $set: req.body },
      {
        new: true,
        runValidators: true
      }
    );

    if (!item) {
      const existingItem = await Item.exists({ _id: id });

      if (!existingItem) {
        return res.status(404).json({
          message: "Item not found."
        });
      }

      return res.status(403).json({
        message: "You are not authorized to update this item."
      });
    }

    return res.json({
      message: "Item updated successfully.",
      item
    });

  } catch (error) {
    console.error("Update item error:", error);

    return res.status(500).json({
      message: "Unable to update item."
    });
  }
};

const deleteItem = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) return res.status(400).json({ message: "Invalid item ID." });

    const item = await Item.findOne({ _id: id, owner: req.user.id });
    if (!item) {
      const existingItem = await Item.exists({ _id: id });
      if (!existingItem) return res.status(404).json({ message: "Item not found." });
      return res.status(403).json({ message: "You are not authorized to archive this item." });
    }
    if (item.status === "ARCHIVED") return res.status(409).json({ message: "This listing is already archived." });

    const activeRequest = await BorrowRequest.exists({
      item: item._id,
      status: { $in: ["PENDING", "APPROVED", "RETURN_REQUESTED"] }
    });
    if (activeRequest) return res.status(409).json({
      message: "This listing cannot be archived while it has a pending request or an active loan. Resolve the request or confirm the return first."
    });

    item.status = "ARCHIVED";
    item.archivedAt = new Date();
    await item.save();
    return res.json({ message: "Listing archived successfully. Its borrowing history has been preserved.", item });
  } catch (error) {
    console.error("Archive item error:", error);
    return res.status(500).json({ message: "Unable to archive this listing." });
  }
};

const searchItems = async (req, res) => {
  try {
    const { keyword, category, condition } = req.query;

    if (
      keyword !== undefined &&
      (typeof keyword !== "string" || keyword.trim().length > 100)
    ) {
      return res.status(400).json({
        message: "Search keyword must not exceed 100 characters."
      });
    }

    if (
      category !== undefined &&
      (typeof category !== "string" || category.trim().length > 50)
    ) {
      return res.status(400).json({
        message: "Invalid category."
      });
    }

    if (
      condition !== undefined &&
      !allowedConditions.includes(condition)
    ) {
      return res.status(400).json({
        message: "Invalid item condition."
      });
    }

    const filter = {
      status: "AVAILABLE"
    };

    if (keyword && keyword.trim()) {
      const escapedKeyword = keyword.trim().replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      const searchRegex = new RegExp(escapedKeyword, "i");

      filter.$or = [
        { title: searchRegex },
        { description: searchRegex },
        { category: searchRegex }
      ];
    }

    if (category && category.trim()) {
      filter.category = new RegExp(
        "^" + category.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "$",
        "i"
      );
    }

    if (condition) {
      filter.condition = condition;
    }

    const items = await Item.find(filter)
      .populate("owner", "fullName")
      .sort({ createdAt: -1 })
      .limit(50);

    return res.json({
      message: "Search completed successfully.",
      count: items.length,
      items
    });

  } catch (error) {
    console.error("Search items error:", error);

    return res.status(500).json({
      message: "Unable to search items."
    });
  }
};

module.exports = {
  createItem,
  getItems,
  getMyItems,
  getItemById,
  updateItem,
  deleteItem,
  searchItems
};