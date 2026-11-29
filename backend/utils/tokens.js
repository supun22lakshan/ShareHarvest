const crypto = require("crypto");

const base64url = (value) => Buffer.from(value).toString("base64url");
const signToken = (user) => {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error("JWT_SECRET must be configured with at least 32 characters.");
  }
  const now = Math.floor(Date.now() / 1000);
  const header = base64url(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const payload = base64url(JSON.stringify({ sub: String(user._id), role: user.role, iat: now, exp: now + 60 * 60 * 24 * 7 }));
  const input = `${header}.${payload}`;
  const signature = crypto.createHmac("sha256", process.env.JWT_SECRET).update(input).digest("base64url");
  return `${input}.${signature}`;
};

const verifyToken = (token) => {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) throw new Error("Authentication is not configured.");
  const parts = String(token || "").split(".");
  if (parts.length !== 3) throw new Error("Invalid token.");
  const input = `${parts[0]}.${parts[1]}`;
  const expected = crypto.createHmac("sha256", process.env.JWT_SECRET).update(input).digest();
  const actual = Buffer.from(parts[2], "base64url");
  if (actual.length !== expected.length || !crypto.timingSafeEqual(actual, expected)) throw new Error("Invalid token.");
  const header = JSON.parse(Buffer.from(parts[0], "base64url").toString("utf8"));
  const payload = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8"));
  if (header.alg !== "HS256" || !payload.sub || !payload.exp || payload.exp <= Math.floor(Date.now() / 1000)) throw new Error("Expired or invalid token.");
  return payload;
};

module.exports = { signToken, verifyToken };
