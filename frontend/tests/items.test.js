import assert from "node:assert/strict";
import { test } from "node:test";

const storage = new Map([
  ["ll_session", JSON.stringify({
    token: "mock-token",
    user: { id: "mock-user-1", fullName: "Alyssa Sy", email: "alyssa.sy@adnu.edu.ph" }
  })]
]);
globalThis.localStorage = {
  getItem(key) {
    return storage.has(key) ? storage.get(key) : null;
  },
  setItem(key, value) {
    storage.set(key, String(value));
  },
  removeItem(key) {
    storage.delete(key);
  }
};
globalThis.window = {
  location: { search: "?mock=1" },
  setTimeout
};

const { api } = await import("../src/api.js");

test("mock item search, details, and borrowing use assigned workflows", async () => {
  const listing = await api.listItems({ page: 1, limit: 50 });
  assert.equal(listing.items.length, 4);

  const search = await api.searchItems({ keyword: "calculator", category: "School supplies" });
  assert.equal(search.items.length, 1);
  assert.equal(search.items[0].title, "Scientific Calculator");

  const details = await api.getItem(search.items[0]._id);
  assert.equal(details.item._id, search.items[0]._id);

  const borrow = await api.createBorrowRequest({
    userId: "mock-user-1",
    itemId: search.items[0]._id,
    borrowDate: "2026-11-18",
    returnDate: "2026-11-19"
  });
  assert.equal(borrow.status, "pending");
  await assert.rejects(
    api.getItem("missing-item"),
    /Item not found or unavailable/
  );
});
