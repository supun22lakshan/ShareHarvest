const User = require("../models/User");
const { verifyToken } = require("../utils/tokens");
const { readSessionCookie } = require("../utils/sessionCookie");

// Public listing/detail routes remain accessible without an account. Attach the
// active session user only when a valid HttpOnly cookie is present.
const optionalAuth = async (req, res, next) => {
  const token = readSessionCookie(req);
  if (!token) return next();

  let payload;
  try {
    payload = verifyToken(token);
  } catch {
    return next();
  }

  try {
    const user = await User.findById(payload.sub);
    if (user && user.accountStatus === "ACTIVE") req.user = user;
    return next();
  } catch (error) {
    return next(error);
  }
};

module.exports = optionalAuth;
