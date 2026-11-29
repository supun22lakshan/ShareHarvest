const test = require("node:test");
const assert = require("node:assert/strict");

process.env.TZ = "Asia/Colombo";

const { toDateTimeLocal, toIsoDateTime } = require("./helpers.js");

test("UTC timestamps display in Sri Lanka local time", () => {
  assert.equal(
    toDateTimeLocal("2026-11-30T00:00:00.000Z"),
    "2026-11-30T05:30"
  );
});

test("Sri Lanka local date-time input converts to the matching UTC instant", () => {
  assert.equal(
    toIsoDateTime("2026-11-30T05:30"),
    "2026-11-30T00:00:00.000Z"
  );
});
