const REWARD_EVENTS = {
  ITEM_LISTED: {
    points: 10,
    description: "Successfully listed an item."
  },

  BORROW_COMPLETED: {
    points: 10,
    description: "Successfully borrowed and returned an item."
  },

  LEND_COMPLETED: {
    points: 15,
    description: "Successfully lent an item."
  }
};

module.exports = REWARD_EVENTS;