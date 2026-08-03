import test from "node:test";
import assert from "node:assert";
import request from "supertest";
import { app } from "./server.js";

test("POST /api/ai-tutor - missing message", async () => {
  const response = await request(app)
    .post("/api/ai-tutor")
    .send({});

  assert.strictEqual(response.status, 400);
  assert.deepStrictEqual(response.body, { error: "Message is required." });
});

test("POST /api/ai-tutor - empty message string", async () => {
  const response = await request(app)
    .post("/api/ai-tutor")
    .send({ message: "   " });

  assert.strictEqual(response.status, 400);
  assert.deepStrictEqual(response.body, { error: "Message is required." });
});

test("POST /api/ai-tutor - message too long", async () => {
  const longMessage = "a".repeat(1001);
  const response = await request(app)
    .post("/api/ai-tutor")
    .send({ message: longMessage });

  assert.strictEqual(response.status, 400);
  assert.deepStrictEqual(response.body, { error: "Message is too long." });
});
