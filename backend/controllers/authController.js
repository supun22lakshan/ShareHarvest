const User = require("../models/User");
const { hashPassword, verifyPassword } = require("../utils/passwords");
const { signToken } = require("../utils/tokens");
const { setSessionCookie, clearSessionCookie } = require("../utils/sessionCookie");

const publicUser = (user) => ({ id: user._id, name: user.name, email: user.email, role: user.role });

const register = async (req, res) => {
  const name = String(req.body?.name || "").trim();
  const email = String(req.body?.email || "").trim().toLowerCase();
  const password = String(req.body?.password || "");
  const role = String(req.body?.role || "").toUpperCase();

  if (!name || name.length > 80) return res.status(400).json({ success: false, message: "Name is required and must be 80 characters or fewer." });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return res.status(400).json({ success: false, message: "Please enter a valid email address." });
  if (password.length < 10 || password.length > 128) return res.status(400).json({ success: false, message: "Password must be between 10 and 128 characters." });
  if (!["PROVIDER", "RECIPIENT"].includes(role)) return res.status(400).json({ success: false, message: "Please choose Food Provider or Recipient." });

  try {
    const passwordHash = await hashPassword(password);
    const user = await User.create({ name, email, passwordHash, role });
    setSessionCookie(res, signToken(user));
    return res.status(201).json({ success: true, message: "Account created successfully.", data: { user: publicUser(user) } });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ success: false, message: "An account with this email already exists." });
    throw error;
  }
};

const login = async (req, res) => {
  const email = String(req.body?.email || "").trim().toLowerCase();
  const password = String(req.body?.password || "");
  if (!email || email.length > 254 || !password || password.length > 128) {
    return res.status(400).json({ success: false, message: "Please enter valid login details." });
  }

  const user = await User.findOne({ email }).select("+passwordHash");
  const valid = user && await verifyPassword(password, user.passwordHash);
  if (!valid) return res.status(401).json({ success: false, message: "Email or password is incorrect." });
  if (user.accountStatus !== "ACTIVE") return res.status(403).json({ success: false, message: "This account is unavailable. Please contact support." });

  setSessionCookie(res, signToken(user));
  return res.json({ success: true, message: "Logged in successfully.", data: { user: publicUser(user) } });
};

const getMe = (req, res) => res.json({ success: true, data: { user: publicUser(req.user) } });

const logout = (req, res) => {
  clearSessionCookie(res);
  return res.json({ success: true, message: "Logged out successfully." });
};

module.exports = { register, login, getMe, logout };
