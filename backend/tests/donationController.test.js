const test = require("node:test");
const assert = require("node:assert/strict");
const Donation = require("../models/Donation");
const { updateDonationStatus } = require("../controllers/donationController");

const id = "507f1f77bcf86cd799439011";
const response = () => ({
  statusCode: 200,
  status(code) { this.statusCode = code; return this; },
  json(body) { this.body = body; return this; },
});

test("legacy donations without provider ownership cannot be reserved", async () => {
  const originalFindOneAndUpdate = Donation.findOneAndUpdate;
  const originalFindById = Donation.findById;
  try {
    Donation.findOneAndUpdate = async () => null;
    Donation.findById = async () => ({
      _id: id,
      status: "AVAILABLE",
      providerId: null,
      availableUntil: new Date(Date.now() + 60_000),
    });
    const res = response();
    await updateDonationStatus({
      params: { id },
      body: { status: "RESERVED" },
      user: { _id: "507f1f77bcf86cd799439012", role: "RECIPIENT" },
    }, res);
    assert.equal(res.statusCode, 409);
    assert.match(res.body.message, /not yet been linked to a provider account/i);
  } finally {
    Donation.findOneAndUpdate = originalFindOneAndUpdate;
    Donation.findById = originalFindById;
  }
});
