const test = require("node:test");
const assert = require("node:assert/strict");
const Donation = require("../models/Donation");
const ProviderReport = require("../models/ProviderReport");
const User = require("../models/User");
const { createProviderReport, reviewProviderReport } = require("../controllers/reportController");

const validId = "507f1f77bcf86cd799439011";
const providerId = "507f1f77bcf86cd799439012";
const reporterId = "507f1f77bcf86cd799439013";

const response = () => ({
  statusCode: 200,
  status(code) { this.statusCode = code; return this; },
  json(body) { this.body = body; return this; },
});

const withModelStubs = async (stubs, run) => {
  const originals = stubs.flatMap(([target, values]) =>
    Object.entries(values).map(([key, value]) => {
      const original = target[key];
      target[key] = value;
      return [target, key, original];
    })
  );
  try { await run(); }
  finally { originals.forEach(([target, key, original]) => { target[key] = original; }); }
};

test("three distinct provider reports trigger temporary suspension", async () => {
  let suspended = false;
  await withModelStubs([
    [Donation, { findById: () => ({ select: async () => ({ _id: validId, providerId }) }) }],
    [User, {
      findById: () => ({ select: async () => ({ _id: providerId, role: "PROVIDER", accountStatus: "ACTIVE" }) }),
      updateOne: async () => { suspended = true; return { modifiedCount: 1 }; },
    }],
    [ProviderReport, { create: async () => ({}), countDocuments: async () => 3 }],
  ], async () => {
    const res = response();
    await createProviderReport({
      body: { donationId: validId, reason: "FRAUD", details: "Listing appears suspicious." },
      user: { _id: reporterId, role: "RECIPIENT" },
    }, res);
    assert.equal(res.statusCode, 201);
    assert.equal(res.body.data.reportCount, 3);
    assert.equal(res.body.data.temporarilySuspended, true);
    assert.equal(suspended, true);
  });
});

test("duplicate reporter is rejected without creating another report", async () => {
  await withModelStubs([
    [Donation, { findById: () => ({ select: async () => ({ _id: validId, providerId }) }) }],
    [User, { findById: () => ({ select: async () => ({ _id: providerId, role: "PROVIDER", accountStatus: "ACTIVE" }) }) }],
    [ProviderReport, { create: async () => { const error = new Error("duplicate"); error.code = 11000; throw error; } }],
  ], async () => {
    const res = response();
    await createProviderReport({
      body: { donationId: validId, reason: "FRAUD" },
      user: { _id: reporterId, role: "RECIPIENT" },
    }, res);
    assert.equal(res.statusCode, 409);
    assert.match(res.body.message, /already submitted/i);
  });
});

test("provider reports enforce one report per reporter and provider", () => {
  const indexes = ProviderReport.schema.indexes();
  assert.ok(indexes.some(([keys, options]) =>
    keys.providerId === 1 && keys.reporterId === 1 && options.unique === true
  ));
});

test("administrator cannot confirm a permanent ban with fewer than three distinct reports", async () => {
  let providerSaved = false;
  const report = {
    _id: validId,
    providerId,
    status: "OPEN",
    save: async () => {},
  };
  const provider = {
    _id: providerId,
    role: "PROVIDER",
    accountStatus: "SUSPENDED",
    save: async () => { providerSaved = true; },
  };
  await withModelStubs([
    [ProviderReport, {
      findById: async () => report,
      countDocuments: async () => 2,
    }],
    [User, { findById: async () => provider }],
  ], async () => {
    const res = response();
    await reviewProviderReport({
      params: { id: validId },
      body: { decision: "CONFIRM_BAN" },
      user: { _id: reporterId, role: "ADMIN" },
    }, res);
    assert.equal(res.statusCode, 409);
    assert.equal(providerSaved, false);
    assert.equal(provider.accountStatus, "SUSPENDED");
  });
});

test("dismissing one report does not restore a provider while three reports remain", async () => {
  let providerSaved = false;
  const report = {
    _id: validId,
    providerId,
    status: "OPEN",
    save: async () => {},
  };
  const provider = {
    _id: providerId,
    role: "PROVIDER",
    accountStatus: "SUSPENDED",
    save: async () => { providerSaved = true; },
  };
  await withModelStubs([
    [ProviderReport, {
      findById: async () => report,
      countDocuments: async () => 3,
    }],
    [User, { findById: async () => provider }],
  ], async () => {
    const res = response();
    await reviewProviderReport({
      params: { id: validId },
      body: { decision: "DISMISS", note: "Insufficient evidence." },
      user: { _id: reporterId, role: "ADMIN" },
    }, res);
    assert.equal(res.statusCode, 200);
    assert.equal(report.status, "DISMISSED");
    assert.equal(provider.accountStatus, "SUSPENDED");
    assert.equal(providerSaved, false);
  });
});

test("dismissing a report restores a suspended provider when fewer than three remain", async () => {
  let providerSaved = false;
  const report = {
    _id: validId,
    providerId,
    status: "OPEN",
    save: async () => {},
  };
  const provider = {
    _id: providerId,
    role: "PROVIDER",
    accountStatus: "SUSPENDED",
    save: async () => { providerSaved = true; },
  };
  await withModelStubs([
    [ProviderReport, {
      findById: async () => report,
      countDocuments: async () => 2,
    }],
    [User, { findById: async () => provider }],
  ], async () => {
    const res = response();
    await reviewProviderReport({
      params: { id: validId },
      body: { decision: "DISMISS" },
      user: { _id: reporterId, role: "ADMIN" },
    }, res);
    assert.equal(res.statusCode, 200);
    assert.equal(provider.accountStatus, "ACTIVE");
    assert.equal(providerSaved, true);
  });
});
