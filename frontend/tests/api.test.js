import assert from "node:assert/strict";
import { test } from "node:test";

const storage = new Map();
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
  location: { search: "?mock=1", origin: "http://localhost" },
  setTimeout
};

const { api, getSession, setSession } = await import("../src/api.js");

test("mock API supports the assigned frontend workflows", async () => {
  assert.equal(api.useMock, true);

  await assert.rejects(
    api.register({ fullName: "Invalid User", email: "user@example.com", password: "password123" }),
    /Only @adnu\.edu\.ph email addresses are allowed/
  );

  const login = await api.login({ email: "alyssa.sy@adnu.edu.ph", password: "password123" });
  assert.ok(login.token);
  assert.equal(login.user.id, "mock-user-1");
  setSession({ token: login.token, user: login.user });
  assert.equal(getSession().user.email, login.user.email);

  const listing = await api.listItems({ page: 1, limit: 50 });
  assert.equal(listing.items.length, 4);

  const search = await api.searchItems({ keyword: "calculator", category: "School supplies" });
  assert.equal(search.items.length, 1);
  assert.equal(search.items[0].title, "Scientific Calculator");

  const details = await api.getItem(search.items[0]._id);
  assert.equal(details.item._id, search.items[0]._id);

  const created = await api.createItem({
    title: "Test notebook",
    description: "A notebook used to verify the listing API flow.",
    category: "Books",
    condition: "NEW",
    dailyRate: 0
  });
  assert.ok(created.item._id);
  assert.equal(created.item.dailyRate, 0);

  const updated = await api.updateItem(created.item._id, { title: "Updated test notebook" });
  assert.equal(updated.item.title, "Updated test notebook");

  const borrow = await api.createBorrowRequest({
    userId: login.user.id,
    itemId: search.items[0]._id,
    borrowDate: "2026-11-18",
    returnDate: "2026-11-19"
  });
  assert.equal(borrow.status, "pending");

  const notifications = await api.listNotifications();
  assert.ok(notifications.some((notification) => !notification.isRead));
  await api.markNotificationRead(notifications[0].id);
  const updatedNotifications = await api.listNotifications();
  assert.equal(updatedNotifications[0].isRead, true);

  assert.equal((await api.getCreditScore()).creditScore, 86);
  assert.equal((await api.getRewards()).points, 1240);

  const report = await api.submitReport({
    category: "Other",
    description: "A report with enough detail for the frontend flow."
  });
  assert.ok(report.report.id);
  assert.equal(report.report.status, "UNDER_REVIEW");
});
