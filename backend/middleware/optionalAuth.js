const User = require("../models/User");
const { verifyToken } = require("../utils/tokens");

// Public listing/detail routes remain accessible without an account. When a
// valid bearer token is present, attach the active user for access-aware fields.
const optionalAuth = async (req, res, next) => {
  const header = req.headers.authorization || "";
  if (!header.startsWith("Bearer ")) return next();

  let payload;
  try {
    payload = verifyToken(header.slice(7));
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
