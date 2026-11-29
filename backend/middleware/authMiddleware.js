const User = require("../models/User");
const { verifyToken } = require("../utils/tokens");
const { readSessionCookie } = require("../utils/sessionCookie");

const requireAuth = async (req, res, next) => {
  try {
    const token = readSessionCookie(req);
    if (!token) return res.status(401).json({ success: false, message: "Please log in to continue." });
    const payload = verifyToken(token);
    const user = await User.findById(payload.sub);
    if (!user || user.accountStatus !== "ACTIVE") return res.status(401).json({ success: false, message: "This account is unavailable. Please contact support." });
    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: "Your session is invalid or has expired. Please log in again." });
  }
};

const allowRoles = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) return res.status(403).json({ success: false, message: "You do not have permission to perform this action." });
  next();
};

module.exports = { requireAuth, allowRoles };
