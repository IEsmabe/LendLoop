const Item = require("../models/Item");
const rewardService = require("./rewardService");

const createItem = async (itemData) => {
  const item = await Item.create(itemData);

  try {
    await rewardService.awardPoints({
      studentId: itemData.owner,
      event: "ITEM_LISTED",
      reference: item._id
    });
  } catch (error) {
    console.error("Item listing reward failed:", error);
  }

  return item;
};


const getItems = async ({ page, limit }) => {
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

  return {
    items,
    pagination: {
      currentPage: page,
      totalPages: Math.ceil(totalItems / limit),
      totalItems,
      limit
    }
  };
};

const getItemById = async (id) => {
  return await Item.findOne({
    _id: id,
    status: "AVAILABLE"
  }).populate("owner", "fullName");
};

const updateItem = async (id, userId, updates) => {
  return await Item.findOneAndUpdate(
    {
      _id: id,
      owner: userId
    },
    { $set: updates },
    {
      new: true,
      runValidators: true
    }
  );
};

const deleteItem = async (id, userId) => {
  return await Item.findOneAndDelete({
    _id: id,
    owner: userId
  });
};

const itemExists = async (id) => {
  return await Item.exists({ _id: id });
};

const searchItems = async ({ keyword, category, condition }) => {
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
    const escapedCategory = category.trim().replace(
      /[.*+?^${}()|[\]\\]/g,
      "\\$&"
    );

    filter.category = new RegExp(
      "^" + escapedCategory + "$",
      "i"
    );
  }

  if (condition) {
    filter.condition = condition;
  }

  return await Item.find(filter)
    .populate("owner", "fullName")
    .sort({ createdAt: -1 })
    .limit(50);
};

module.exports = {
  createItem,
  getItems,
  getItemById,
  updateItem,
  deleteItem,
  itemExists,
  searchItems
};