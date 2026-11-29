const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 },
  passwordHash: { type: String, required: true, select: false },
  // ADMIN accounts must be provisioned privately; public registration rejects this role.
  role: { type: String, required: true, enum: ["PROVIDER", "RECIPIENT", "ADMIN"] },
  accountStatus: { type: String, enum: ["ACTIVE", "SUSPENDED", "BANNED"], default: "ACTIVE" },
}, { timestamps: true });

module.exports = mongoose.model("User", userSchema);
