const mongoose = require("mongoose");
const Donation = require("../models/Donation");

const PHONE_PATTERN = /^07\d{8}$/;
const CATEGORIES = ["Bakery", "Prepared Meals", "Fruits & Vegetables", "Groceries", "Beverages", "Other"];
const QUANTITY_UNITS = ["Items", "Packs", "Meals", "Kg", "Boxes", "Bags", "Bottles"];
const EDITABLE_FIELDS = [
  "providerName",
  "foodName",
  "category",
  "quantity",
  "quantityUnit",
  "location",
  "contactNumber",
  "availableUntil",
  "expiresAt",
  "description",
];

const validateDonation = (values, requireAll = true) => {
  const required = [
    ["providerName", "Please enter the food provider name."],
    ["foodName", "Please enter the food name."],
    ["category", "Please select a food category."],
    ["quantityUnit", "Please select a quantity unit."],
    ["location", "Please enter a pickup location."],
    ["contactNumber", "Please enter a contact number."],
    ["availableUntil", "Please select when the food will be available until."],
    ["expiresAt", "Please enter the food expiry date."],
    ["description", "Please enter a description."],
  ];

  for (const [field, message] of required) {
    if (requireAll && (values[field] === undefined || String(values[field]).trim() === "")) return message;
  }

  if (requireAll && (values.quantity === undefined || values.quantity === "")) return "Please enter a quantity.";
  const textLimits = [
    ["providerName", 80, "Provider name"],
    ["foodName", 100, "Food name"],
    ["location", 150, "Pickup location"],
  ];

  for (const [field, maxLength, label] of textLimits) {
    if (values[field] !== undefined) {
      const value = String(values[field]).trim();
      if (!value) return `${label} is required.`;
      if (value.length > maxLength) return `${label} cannot exceed ${maxLength} characters.`;
    }
  }

  if (values.category !== undefined && !CATEGORIES.includes(values.category)) return "Please select a valid food category.";
  if (values.quantityUnit !== undefined && !QUANTITY_UNITS.includes(values.quantityUnit)) return "Please select a valid quantity unit.";
  if (values.quantity !== undefined && (!Number.isInteger(Number(values.quantity)) || Number(values.quantity) < 1 || Number(values.quantity) > 100000)) {
    return "Quantity must be a whole number between 1 and 100000.";
  }
  if (values.contactNumber !== undefined && !PHONE_PATTERN.test(String(values.contactNumber))) {
    return "Please enter a valid Sri Lankan contact number.";
  }
  if (values.description !== undefined && String(values.description).trim().length > 300) {
    return "Description cannot exceed 300 characters.";
  }
  const now = new Date();
  if (values.availableUntil !== undefined) {
    const pickupTime = new Date(values.availableUntil);
    if (Number.isNaN(pickupTime.getTime())) return "Please enter a valid available-until time.";
    if (pickupTime <= now) return "Available-until time must be in the future.";
  }
  if (values.expiresAt !== undefined) {
    const expiryTime = new Date(values.expiresAt);
    if (Number.isNaN(expiryTime.getTime())) return "Please enter a valid food expiry date.";
    if (expiryTime <= now) return "Food expiry date must be in the future.";
    if (values.availableUntil !== undefined && expiryTime < new Date(values.availableUntil)) return "Pickup availability cannot continue beyond the food expiry date.";
  }
  return null;
};

const getDonations = async (req, res) => {
  const donations = await Donation.find().sort({ createdAt: -1 });
  // Contact details are private; they are only returned by authorized detail
  // and provider-management endpoints.
  const publicDonations = donations.map((donation) => {
    const item = donation.toObject();
    item.providerAccountLinked = Boolean(donation.providerId);
    delete item.contactNumber;
    delete item.providerId;
    delete item.reservedBy;
    return item;
  });
  res.json({ success: true, data: publicDonations });
};

const getMyDonations = async (req, res) => {
  const donations = await Donation.find({ providerId: req.user._id }).sort({ createdAt: -1 });
  res.json({ success: true, data: donations });
};

const getDonationStats = async (req, res) => {
  const [summary] = await Donation.aggregate([
    {
      $group: {
        _id: null,
        available: { $sum: { $cond: [{ $and: [{ $eq: ["$status", "AVAILABLE"] }, { $gt: ["$availableUntil", new Date()] }, { $or: [{ $gt: ["$expiresAt", new Date()] }, { $eq: [{ $type: "$expiresAt" }, "missing"] }] }] }, 1, 0] } },
        reserved: { $sum: { $cond: [{ $eq: ["$status", "RESERVED"] }, 1, 0] } },
        collected: { $sum: { $cond: [{ $eq: ["$status", "COLLECTED"] }, 1, 0] } },
        totalItemsRescued: {
          $sum: { $cond: [{ $eq: ["$status", "COLLECTED"] }, "$quantity", 0] },
        },
      },
    },
  ]);

  res.json({
    success: true,
    data: summary || { available: 0, reserved: 0, collected: 0, totalItemsRescued: 0 },
  });
};

const getDonationById = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(404).json({ success: false, message: "Donation not found." });
  }
  const donation = await Donation.findById(req.params.id);
  if (!donation) return res.status(404).json({ success: false, message: "Donation not found." });

  const item = donation.toObject();
  item.providerAccountLinked = Boolean(donation.providerId);
  const isProvider = req.user && donation.providerId && String(donation.providerId) === String(req.user._id);
  const isReservedRecipient = req.user && donation.reservedBy && String(donation.reservedBy) === String(req.user._id);
  if (!isProvider && !isReservedRecipient) delete item.contactNumber;
  delete item.providerId;
  delete item.reservedBy;

  res.json({ success: true, data: item });
};

const createDonation = async (req, res) => {
  if (Object.keys(req.body || {}).some((field) => !EDITABLE_FIELDS.includes(field))) return res.status(400).json({ success: false, message: "Request contains unsupported fields." });
  const validationMessage = validateDonation(req.body);
  if (validationMessage) return res.status(400).json({ success: false, message: validationMessage });

  const data = Object.fromEntries(EDITABLE_FIELDS.map((field) => [field, req.body[field]]));
  data.providerId = req.user._id;
  data.providerName = req.user.name;
  
  const donation = await Donation.create(data);
  res.status(201).json({ success: true, message: "Donation created successfully.", data: donation });
};

const updateDonation = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(404).json({ success: false, message: "Donation not found." });
  }
  const donation = await Donation.findById(req.params.id);
  if (!donation) return res.status(404).json({ success: false, message: "Donation not found." });
  if (!donation.providerId || String(donation.providerId) !== String(req.user._id)) {
    return res.status(403).json({ success: false, message: "You can only edit donations created by your account." });
  }
  if (donation.status !== "AVAILABLE") {
    return res.status(409).json({ success: false, message: "Reserved or collected donations cannot be edited." });
  }

  if (Object.keys(req.body || {}).some((field) => !EDITABLE_FIELDS.includes(field))) return res.status(400).json({ success: false, message: "Request contains unsupported fields." });
  const nextValues = Object.fromEntries(EDITABLE_FIELDS.map((field) => [field, req.body[field] ?? donation[field]]));
  if (!nextValues.expiresAt) nextValues.expiresAt = nextValues.availableUntil;
  const validationMessage = validateDonation(nextValues);
  if (validationMessage) return res.status(400).json({ success: false, message: validationMessage });

  const updates = Object.fromEntries(
    EDITABLE_FIELDS
      .filter((field) => field !== "providerName" && req.body[field] !== undefined)
      .map((field) => [field, req.body[field]])
  );
  updates.providerName = req.user.name;

  // The status condition makes editing atomic with reservation: a listing
  // cannot be changed after a recipient reserves it in a concurrent request.
  const updatedDonation = await Donation.findOneAndUpdate(
    { _id: req.params.id, providerId: req.user._id, status: "AVAILABLE" },
    { $set: updates },
    { new: true, runValidators: true }
  );

  if (!updatedDonation) {
    const latestDonation = await Donation.findById(req.params.id);
    if (!latestDonation) return res.status(404).json({ success: false, message: "Donation not found." });
    if (!latestDonation.providerId || String(latestDonation.providerId) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: "You can only edit donations created by your account." });
    }
    return res.status(409).json({ success: false, message: "This donation is no longer available for editing." });
  }

  res.json({ success: true, message: "Donation updated successfully.", data: updatedDonation });
};

const deleteDonation = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(404).json({ success: false, message: "Donation not found." });
  }
  const donation = await Donation.findOneAndDelete({
    _id: req.params.id,
    providerId: req.user._id,
    status: "AVAILABLE",
  });
  if (!donation) {
    const existing = await Donation.findById(req.params.id);
    if (!existing) return res.status(404).json({ success: false, message: "Donation not found." });
    if (!existing.providerId || String(existing.providerId) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: "You can only delete donations created by your account." });
    }
    return res.status(409).json({
      success: false,
      message: "Reserved or collected donations cannot be deleted, so pickup and impact records are preserved.",
    });
  }
  res.json({ success: true, message: "Donation deleted successfully." });
};

const updateDonationStatus = async (req, res) => {
  const { status } = req.body;
  if (status === "RESERVED" && req.user.role !== "RECIPIENT") {
    return res.status(403).json({ success: false, message: "Only recipient accounts can reserve donations." });
  }
  if (status === "COLLECTED" && req.user.role !== "PROVIDER") {
    return res.status(403).json({ success: false, message: "Only food providers can mark donations as collected." });
  }

  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(404).json({ success: false, message: "Donation not found." });
  }

  // Perform the status transition in one database operation. The current status
  // is part of the filter, so concurrent requests cannot both reserve the same
  // AVAILABLE donation.
  const allowedPreviousStatus = {
    RESERVED: "AVAILABLE",
    COLLECTED: "RESERVED",
  }[status];

  if (!allowedPreviousStatus) {
    return res.status(400).json({
      success: false,
      message: "Only AVAILABLE to RESERVED and RESERVED to COLLECTED transitions are allowed.",
    });
  }

  const filter = {
    _id: req.params.id,
    status: allowedPreviousStatus,
    ...(status === "COLLECTED" ? { providerId: req.user._id } : {}),
  };

  if (status === "RESERVED") {
    filter.availableUntil = { $gt: new Date() };
    filter.$or = [{ expiresAt: { $gt: new Date() } }, { expiresAt: { $exists: false } }];
    filter.providerId = { $exists: true, $nin: [null, req.user._id] };
  }

  const donation = await Donation.findOneAndUpdate(
    filter,
    { $set: { status, ...(status === "RESERVED" ? { reservedBy: req.user._id } : {}) } },
    { new: true, runValidators: true }
  );

  if (!donation) {
    const existingDonation = await Donation.findById(req.params.id);
    if (!existingDonation) {
      return res.status(404).json({ success: false, message: "Donation not found." });
    }

    if (status === "RESERVED" && !existingDonation.providerId) {
      return res.status(409).json({
        success: false,
        message: "This older listing has not yet been linked to a provider account and cannot be reserved online.",
      });
    }

    if (
      status === "RESERVED" &&
      existingDonation.status === "AVAILABLE" &&
      (existingDonation.availableUntil <= new Date() || (existingDonation.expiresAt && existingDonation.expiresAt <= new Date()))
    ) {
      return res.status(409).json({
        success: false,
        message: "Pickup deadline or food expiry has passed. This donation cannot be reserved.",
      });
    }

    return res.status(409).json({
      success: false,
      message: "This donation has already changed status. Refresh the listing and try again.",
    });
  }

  const message = status === "RESERVED"
    ? "Donation reserved successfully."
    : "Donation marked as collected.";

  return res.json({ success: true, message, data: donation });
};

module.exports = {
  getDonations,
  getMyDonations,
  getDonationStats,
  getDonationById,
  createDonation,
  updateDonation,
  deleteDonation,
  updateDonationStatus,
};
