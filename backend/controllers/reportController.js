const mongoose = require("mongoose");
const Donation = require("../models/Donation");
const ProviderReport = require("../models/ProviderReport");
const User = require("../models/User");

const createProviderReport = async (req, res) => {
  const { donationId, reason, details = "" } = req.body || {};
  const allowedReasons = ["FRAUD", "MISLEADING_LISTING", "UNSAFE_FOOD", "NO_SHOW", "HARASSMENT", "OTHER"];

  if (!mongoose.isValidObjectId(donationId)) {
    return res.status(400).json({ success: false, message: "Please select a valid donation listing." });
  }
  if (!allowedReasons.includes(reason)) {
    return res.status(400).json({ success: false, message: "Please select a valid report reason." });
  }
  if (typeof details !== "string" || details.trim().length > 1000) {
    return res.status(400).json({ success: false, message: "Additional details must be 1000 characters or fewer." });
  }

  const donation = await Donation.findById(donationId).select("providerId");
  if (!donation || !donation.providerId) {
    return res.status(404).json({ success: false, message: "This listing cannot be reported because its provider account is unavailable." });
  }
  if (String(donation.providerId) === String(req.user._id)) {
    return res.status(403).json({ success: false, message: "You cannot report your own provider account." });
  }
  const provider = await User.findById(donation.providerId).select("_id role accountStatus");
  if (!provider || provider.role !== "PROVIDER") {
    return res.status(404).json({ success: false, message: "Provider account not found." });
  }

  try {
    await ProviderReport.create({
      providerId: provider._id,
      reporterId: req.user._id,
      donationId: donation._id,
      reason,
      details: details.trim(),
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ success: false, message: "You have already submitted a report about this provider." });
    }
    throw error;
  }

  const reportCount = await ProviderReport.countDocuments({
    providerId: provider._id,
    status: { $in: ["OPEN", "CONFIRMED", "REVIEWED"] },
  });

  let temporarilySuspended = false;
  if (reportCount >= 3 && provider.accountStatus === "ACTIVE") {
    const result = await User.updateOne(
      { _id: provider._id, role: "PROVIDER", accountStatus: "ACTIVE" },
      { $set: { accountStatus: "SUSPENDED" } }
    );
    temporarilySuspended = result.modifiedCount === 1;
  }

  return res.status(201).json({
    success: true,
    message: temporarilySuspended
      ? "Report submitted. This provider has been temporarily suspended pending administrator review."
      : "Report submitted securely. An administrator can review the report.",
    data: { reportCount, temporarilySuspended },
  });
};

const getProviderReports = async (req, res) => {
  const reports = await ProviderReport.find({ status: "OPEN" })
    .populate("providerId", "name email accountStatus")
    .populate("reporterId", "name email")
    .populate("donationId", "foodName category")
    .sort({ createdAt: 1 })
    .limit(200)
    .lean();
  res.json({ success: true, data: reports });
};

const reviewProviderReport = async (req, res) => {
  const { decision, note = "" } = req.body || {};
  if (!["CONFIRM_BAN", "RESTORE", "DISMISS"].includes(decision)) {
    return res.status(400).json({ success: false, message: "Choose a valid moderation decision." });
  }
  if (typeof note !== "string" || note.trim().length > 1000) {
    return res.status(400).json({ success: false, message: "Review note must be 1000 characters or fewer." });
  }
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(404).json({ success: false, message: "Report not found." });
  }

  const report = await ProviderReport.findById(req.params.id);
  if (!report) return res.status(404).json({ success: false, message: "Report not found." });
  if (report.status !== "OPEN") return res.status(409).json({ success: false, message: "This report has already been reviewed." });

  const provider = await User.findById(report.providerId);
  if (!provider || provider.role !== "PROVIDER") {
    return res.status(404).json({ success: false, message: "Provider account not found." });
  }

  if (decision === "CONFIRM_BAN") {
    const distinctReports = await ProviderReport.countDocuments({
      providerId: provider._id,
      status: { $in: ["OPEN", "CONFIRMED", "REVIEWED"] },
    });
    if (distinctReports < 3) {
      return res.status(409).json({ success: false, message: "A permanent ban requires at least three distinct recipient reports and administrator review." });
    }
    provider.accountStatus = "BANNED";
    await provider.save();
    report.status = "CONFIRMED";
  } else if (decision === "RESTORE") {
    provider.accountStatus = "ACTIVE";
    await provider.save();
    report.status = "REVIEWED";
  } else {
    report.status = "DISMISSED";
  }

  report.reviewedBy = req.user._id;
  report.reviewedAt = new Date();
  report.reviewNote = note.trim();
  await report.save();

  // Dismissing one report must not restore an account while three or more
  // distinct, non-dismissed reports still remain under review.
  if (decision === "DISMISS" && provider.accountStatus === "SUSPENDED") {
    const remainingReports = await ProviderReport.countDocuments({
      providerId: provider._id,
      status: { $in: ["OPEN", "CONFIRMED", "REVIEWED"] },
    });
    if (remainingReports < 3) {
      provider.accountStatus = "ACTIVE";
      await provider.save();
    }
  }

  return res.json({
    success: true,
    message: decision === "CONFIRM_BAN"
      ? "Provider permanently banned after administrator review."
      : decision === "RESTORE"
        ? "Provider account restored after administrator review."
        : "Report dismissed.",
  });
};

module.exports = { createProviderReport, getProviderReports, reviewProviderReport };
