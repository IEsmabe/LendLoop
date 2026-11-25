const itemService = require("../services/itemService");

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

    const item = await itemService.createItem({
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

    const result = await itemService.getItems({
      page,
      limit
    });

    return res.json({
      message: "Items retrieved successfully.",
      ...result
    });

  } catch (error) {
    console.error("Get items error:", error);

    return res.status(500).json({
      message: "Unable to retrieve items."
    });
  }
};

const getItemById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!/^[a-fA-F0-9]{24}$/.test(id)) {
      return res.status(400).json({
        message: "Invalid item ID."
      });
    }

    const item = await itemService.getItemById(id);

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

    if (!/^[a-fA-F0-9]{24}$/.test(id)) {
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

    const normalizedUpdates = { ...req.body };

    if (title !== undefined) {
      normalizedUpdates.title = title.trim();
    }

    if (description !== undefined) {
      normalizedUpdates.description = description.trim();
    }

    if (category !== undefined) {
      normalizedUpdates.category = category.trim();
    }

    const item = await itemService.updateItem(
      id,
      req.user.id,
      normalizedUpdates
    );

    if (!item) {
      const exists = await itemService.itemExists(id);

      if (!exists) {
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

    if (!/^[a-fA-F0-9]{24}$/.test(id)) {
      return res.status(400).json({
        message: "Invalid item ID."
      });
    }

    const item = await itemService.deleteItem(
      id,
      req.user.id
    );

    if (!item) {
      const exists = await itemService.itemExists(id);

      if (!exists) {
        return res.status(404).json({
          message: "Item not found."
        });
      }

      return res.status(403).json({
        message: "You are not authorized to delete this item."
      });
    }

    return res.json({
      message: "Item deleted successfully."
    });

  } catch (error) {
    console.error("Delete item error:", error);

    return res.status(500).json({
      message: "Unable to delete item."
    });
  }
};

const searchItems = async (req, res) => {
  try {
    const { keyword, category, condition } = req.query;

    if (
      keyword !== undefined &&
      (typeof keyword !== "string" ||
        keyword.trim().length > 100)
    ) {
      return res.status(400).json({
        message: "Search keyword must not exceed 100 characters."
      });
    }

    if (
      category !== undefined &&
      (typeof category !== "string" ||
        category.trim().length > 50)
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

    const items = await itemService.searchItems({
      keyword,
      category,
      condition
    });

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
  getItemById,
  updateItem,
  deleteItem,
  searchItems
};