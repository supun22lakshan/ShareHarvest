const mongoose = require("mongoose");

const providerReportSchema = new mongoose.Schema({
  providerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  reporterId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  donationId: { type: mongoose.Schema.Types.ObjectId, ref: "Donation", required: true },
  reason: {
    type: String,
    required: true,
    enum: ["FRAUD", "MISLEADING_LISTING", "UNSAFE_FOOD", "NO_SHOW", "HARASSMENT", "OTHER"],
  },
  details: { type: String, trim: true, maxlength: 1000, default: "" },
  status: { type: String, enum: ["OPEN", "DISMISSED", "CONFIRMED", "REVIEWED"], default: "OPEN", index: true },
  reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  reviewedAt: { type: Date, default: null },
  reviewNote: { type: String, trim: true, maxlength: 1000, default: "" },
}, { timestamps: true });

providerReportSchema.index({ providerId: 1, reporterId: 1 }, { unique: true });

module.exports = mongoose.model("ProviderReport", providerReportSchema);
