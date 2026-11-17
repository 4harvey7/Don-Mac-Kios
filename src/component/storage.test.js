// Run with: npm test (node:test, no extra dependencies)
import { test } from "node:test";
import assert from "node:assert/strict";

// Minimal in-memory localStorage stand-in for Node.
const mem = new Map();
globalThis.localStorage = {
    getItem: (k) => (mem.has(k) ? mem.get(k) : null),
    setItem: (k, v) => mem.set(k, String(v)),
    removeItem: (k) => mem.delete(k),
};

const { load, save, signUp, loadUsers, hashPassword, verifyLogin } = await import("./storage.js");

test("load survives corrupted JSON and wrong shapes", () => {
    mem.set("cart", "{not json");
    assert.deepEqual(load("cart", []), []);
    mem.set("cart", '{"a":1}');
    assert.deepEqual(load("cart", []), []);
    mem.set("users", "null");
    assert.deepEqual(load("users", {}), {});
    save("user", { id: "1" });
    assert.deepEqual(load("user", null), { id: "1" });
});

test("signUp validates, rejects duplicates and never stores the plain password", async () => {
    mem.clear();
    const ok = { id: " 123 ", name: "Ana", password: "secret", confirm: "secret" };
    assert.equal(await signUp({ ...ok, name: "" }), "Please fill in all fields.");
    assert.equal(await signUp({ ...ok, id: "12a" }), "ID number must contain digits only.");
    assert.equal(await signUp({ ...ok, confirm: "nope" }), "Passwords do not match.");
    assert.equal(await signUp(ok), null);
    assert.equal(await signUp(ok), "That ID number is already registered.");

    const user = loadUsers()["123"];
    assert.equal(user.name, "Ana");
    assert.ok(!mem.get("users").includes("secret"));
    assert.equal(await hashPassword("secret", user.salt), user.hash);
    assert.notEqual(await hashPassword("wrong", user.salt), user.hash);
});

test("verifyLogin needs the right ID and password", async () => {
    mem.clear();
    await signUp({ id: "7", name: "Bo", password: "pw", confirm: "pw" });
    assert.equal((await verifyLogin(" 7 ", "pw")).name, "Bo");
    assert.equal(await verifyLogin("7", "bad"), null);
    assert.equal(await verifyLogin("7", ""), null);
    assert.equal(await verifyLogin("8", "pw"), null);
});
