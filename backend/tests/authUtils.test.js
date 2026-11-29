const test = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const { hashPassword, verifyPassword } = require("../utils/passwords");
const { signToken, verifyToken } = require("../utils/tokens");
const createRateLimiter = require("../middleware/rateLimiter");

const TEST_SECRET = "shareharvest-test-secret-at-least-32-characters-long";

test("password hashes verify the original password only", async () => {
  const password = "correct-horse-battery-staple";
  const hash = await hashPassword(password);

  assert.notEqual(hash, password);
  assert.equal(await verifyPassword(password, hash), true);
  assert.equal(await verifyPassword("a-different-password", hash), false);
});

test("password verification rejects malformed stored hashes", async () => {
  assert.equal(await verifyPassword("anything", "not-a-valid-hash"), false);
  assert.equal(await verifyPassword("anything", `${"a".repeat(32)}:not-hex`), false);
  assert.equal(await verifyPassword("anything", `${"a".repeat(32)}:abcd`), false);
});

test("signed access tokens contain the expected user subject", () => {
  process.env.JWT_SECRET = TEST_SECRET;
  const token = signToken({ _id: "507f1f77bcf86cd799439011", role: "PROVIDER" });
  const payload = verifyToken(token);

  assert.equal(payload.sub, "507f1f77bcf86cd799439011");
  assert.equal(payload.role, "PROVIDER");
  assert.ok(payload.exp > payload.iat);
});

test("tampered access tokens are rejected", () => {
  process.env.JWT_SECRET = TEST_SECRET;
  const token = signToken({ _id: "507f1f77bcf86cd799439011", role: "RECIPIENT" });
  const [header, payload, signature] = token.split(".");
  const replacement = signature[0] === "a" ? "b" : "a";

  assert.throws(() => verifyToken(`${header}.${payload}.${replacement}${signature.slice(1)}`));
});

test("expired access tokens are rejected", () => {
  process.env.JWT_SECRET = TEST_SECRET;
  const header = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url");
  const payload = Buffer.from(JSON.stringify({ sub: "507f1f77bcf86cd799439011", iat: 1, exp: 2 })).toString("base64url");
  const input = `${header}.${payload}`;
  const signature = crypto.createHmac("sha256", TEST_SECRET).update(input).digest("base64url");

  assert.throws(() => verifyToken(`${input}.${signature}`), /Expired or invalid token/);
});

test("rate limiter permits requests up to the configured limit", async () => {
  const counts = new Map();
  const model = {
    findOneAndUpdate: (filter) => ({
      lean: async () => {
        const count = (counts.get(filter._id) || 0) + 1;
        counts.set(filter._id, count);
        return { count };
      },
    }),
  };
  const limiter = createRateLimiter({
    scope: "test-login",
    limit: 2,
    windowMs: 60_000,
    model,
    now: () => 120_000,
    secret: () => TEST_SECRET,
  });
  const makeResponse = () => ({
    statusCode: 200,
    headers: {},
    status(code) { this.statusCode = code; return this; },
    set(name, value) { this.headers[name] = value; return this; },
    json(body) { this.body = body; return this; },
  });
  const request = { ip: "192.0.2.10", socket: {} };

  let nextCalls = 0;
  await limiter(request, makeResponse(), () => { nextCalls += 1; });
  await limiter(request, makeResponse(), () => { nextCalls += 1; });
  const blocked = makeResponse();
  await limiter(request, blocked, () => { nextCalls += 1; });

  assert.equal(nextCalls, 2);
  assert.equal(blocked.statusCode, 429);
  assert.ok(Number(blocked.headers["Retry-After"]) > 0);
});

test("rate limiter starts a separate counter for a new time window", async () => {
  const counts = new Map();
  const model = {
    findOneAndUpdate: (filter) => ({
      lean: async () => {
        const count = (counts.get(filter._id) || 0) + 1;
        counts.set(filter._id, count);
        return { count };
      },
    }),
  };
  let currentTime = 60_000;
  const limiter = createRateLimiter({
    scope: "test-register",
    limit: 1,
    windowMs: 60_000,
    model,
    now: () => currentTime,
    secret: () => TEST_SECRET,
  });
  const makeResponse = () => ({
    statusCode: 200,
    status(code) { this.statusCode = code; return this; },
    set() { return this; },
    json(body) { this.body = body; return this; },
  });
  const request = { ip: "192.0.2.11", socket: {} };

  await limiter(request, makeResponse(), () => {});
  currentTime = 120_000;
  const nextWindow = makeResponse();
  let passed = false;
  await limiter(request, nextWindow, () => { passed = true; });

  assert.equal(passed, true);
  assert.equal(nextWindow.statusCode, 200);
});
