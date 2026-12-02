const test = require("node:test");
const assert = require("node:assert/strict");
const Donation = require("../models/Donation");
const { updateDonation, deleteDonation, updateDonationStatus } = require("../controllers/donationController");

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


const providerId = "507f1f77bcf86cd799439012";
const future = (hours = 2) => new Date(Date.now() + hours * 60 * 60 * 1000);
const makeDonation = (status = "AVAILABLE") => ({
  _id: id,
  providerId,
  status,
  providerName: "ShareHarvest Provider",
  foodName: "Vegetable Rice Packs",
  category: "Prepared Meals",
  quantity: 10,
  quantityUnit: "Meals",
  location: "Colombo",
  contactNumber: "0712345678",
  availableUntil: future(2),
  expiresAt: future(4),
  description: "Freshly prepared meals for collection.",
});

test("reserved donations cannot be edited", async () => {
  const originalFindById = Donation.findById;
  const originalFindOneAndUpdate = Donation.findOneAndUpdate;
  let updateCalled = false;
  try {
    Donation.findById = async () => makeDonation("RESERVED");
    Donation.findOneAndUpdate = async () => { updateCalled = true; return null; };
    const res = response();
    await updateDonation({
      params: { id },
      body: { description: "Changed after reservation." },
      user: { _id: providerId, role: "PROVIDER", name: "ShareHarvest Provider" },
    }, res);
    assert.equal(res.statusCode, 409);
    assert.equal(updateCalled, false);
  } finally {
    Donation.findById = originalFindById;
    Donation.findOneAndUpdate = originalFindOneAndUpdate;
  }
});

test("available donation edits use an atomic AVAILABLE status condition", async () => {
  const originalFindById = Donation.findById;
  const originalFindOneAndUpdate = Donation.findOneAndUpdate;
  let capturedFilter;
  try {
    const donation = makeDonation("AVAILABLE");
    Donation.findById = async () => donation;
    Donation.findOneAndUpdate = async (filter, update) => {
      capturedFilter = filter;
      return { ...donation, ...update.$set };
    };
    const res = response();
    await updateDonation({
      params: { id },
      body: { description: "Updated pickup details." },
      user: { _id: providerId, role: "PROVIDER", name: "ShareHarvest Provider" },
    }, res);
    assert.equal(res.statusCode, 200);
    assert.equal(capturedFilter.status, "AVAILABLE");
    assert.equal(res.body.data.description, "Updated pickup details.");
  } finally {
    Donation.findById = originalFindById;
    Donation.findOneAndUpdate = originalFindOneAndUpdate;
  }
});

test("reserved donations cannot be deleted", async () => {
  const originalFindById = Donation.findById;
  const originalFindOneAndDelete = Donation.findOneAndDelete;
  try {
    Donation.findOneAndDelete = async () => null;
    Donation.findById = async () => makeDonation("RESERVED");
    const res = response();
    await deleteDonation({
      params: { id },
      user: { _id: providerId, role: "PROVIDER" },
    }, res);
    assert.equal(res.statusCode, 409);
    assert.match(res.body.message, /cannot be deleted/i);
  } finally {
    Donation.findById = originalFindById;
    Donation.findOneAndDelete = originalFindOneAndDelete;
  }
});

test("available donation deletion is restricted by ownership and status", async () => {
  const originalFindOneAndDelete = Donation.findOneAndDelete;
  let capturedFilter;
  try {
    Donation.findOneAndDelete = async (filter) => {
      capturedFilter = filter;
      return makeDonation("AVAILABLE");
    };
    const res = response();
    await deleteDonation({
      params: { id },
      user: { _id: providerId, role: "PROVIDER" },
    }, res);
    assert.equal(res.statusCode, 200);
    assert.equal(String(capturedFilter.providerId), providerId);
    assert.equal(capturedFilter.status, "AVAILABLE");
  } finally {
    Donation.findOneAndDelete = originalFindOneAndDelete;
  }
});
