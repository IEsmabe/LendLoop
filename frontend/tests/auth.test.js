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
  location: { search: "?mock=1" },
  setTimeout
};

const { api, getSession, setSession } = await import("../src/api.js");

test("mock auth enforces ADNU registration and persists login sessions", async () => {
  assert.equal(api.useMock, true);
  await assert.rejects(
    api.register({ fullName: "Test User", email: "user@example.com", password: "password123" }),
    /Only @adnu\.edu\.ph email addresses are allowed/
  );

  const registration = await api.register({
    fullName: "Browser Test",
    email: "browser.test@adnu.edu.ph",
    password: "password123"
  });
  assert.equal(registration.emailSent, true);

  const login = await api.login({ email: registration.email, password: "password123" });
  assert.ok(login.token);
  assert.equal(login.user.email, registration.email);
  setSession({ token: login.token, user: login.user });
  assert.deepEqual(getSession(), { token: login.token, user: login.user });
});
