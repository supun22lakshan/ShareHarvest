require("dotenv").config();
const mongoose = require("mongoose");
const User = require("../models/User");
const { hashPassword } = require("../utils/passwords");

const run = async () => {
  const { MONGO_URI, ADMIN_EMAIL, ADMIN_NAME, ADMIN_PASSWORD } = process.env;
  if (!MONGO_URI || !ADMIN_EMAIL || !ADMIN_NAME || !ADMIN_PASSWORD) {
    throw new Error("Set MONGO_URI, ADMIN_EMAIL, ADMIN_NAME, and ADMIN_PASSWORD privately before running this command.");
  }
  if (ADMIN_PASSWORD.length < 14 || ADMIN_PASSWORD.length > 128) {
    throw new Error("ADMIN_PASSWORD must be between 14 and 128 characters.");
  }
  await mongoose.connect(MONGO_URI);
  const email = ADMIN_EMAIL.trim().toLowerCase();
  const existing = await User.findOne({ email });
  if (existing) {
    if (existing.role !== "ADMIN") throw new Error("That email already belongs to a non-admin account. No changes were made.");
    throw new Error("An administrator already exists for that email. No changes were made.");
  }
  const passwordHash = await hashPassword(ADMIN_PASSWORD);
  await User.create({ name: ADMIN_NAME.trim(), email, passwordHash, role: "ADMIN", accountStatus: "ACTIVE" });
  process.stdout.write("Administrator account created. Remove the temporary ADMIN_* environment values after this one-time operation.\n");
};

run()
  .catch((error) => {
    process.stderr.write(`${error.message}\n`);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState) await mongoose.disconnect();
  });
