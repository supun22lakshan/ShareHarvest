const crypto = require("node:crypto");
const RateLimitCounter = require("../models/RateLimitCounter");

const createRateLimiter = ({
  scope,
  limit,
  windowMs,
  model = RateLimitCounter,
  now = Date.now,
  secret = () => process.env.JWT_SECRET,
}) => {
  if (!scope || !Number.isInteger(limit) || limit < 1 || !Number.isInteger(windowMs) || windowMs < 1000) {
    throw new Error("A rate limiter requires a scope, positive limit, and window of at least one second.");
  }

  return async (req, res, next) => {
    try {
      const currentTime = now();
      const windowStart = Math.floor(currentTime / windowMs) * windowMs;
      const identity = req.ip || req.socket?.remoteAddress || "unknown";
      const key = crypto.createHmac("sha256", secret())
        .update(`${scope}:${identity}:${windowStart}`)
        .digest("hex");

      const counter = await model.findOneAndUpdate(
        { _id: key },
        {
          $inc: { count: 1 },
          $setOnInsert: { expiresAt: new Date(windowStart + windowMs * 2) },
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      ).lean();

      if (counter.count > limit) {
        const retryAfter = Math.max(1, Math.ceil((windowStart + windowMs - currentTime) / 1000));
        res.set("Retry-After", String(retryAfter));
        return res.status(429).json({
          success: false,
          message: "Too many attempts. Please wait before trying again.",
        });
      }

      return next();
    } catch (error) {
      return next(error);
    }
  };
};

module.exports = createRateLimiter;
