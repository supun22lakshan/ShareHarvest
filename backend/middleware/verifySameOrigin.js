const verifySameOrigin = (req, res, next) => {
  if (!["POST", "PUT", "PATCH", "DELETE"].includes(req.method)) return next();
  const origin = req.headers.origin;
  // Non-browser clients do not send Origin; browser requests must match a configured UI origin.
  if (!origin) return next();
  const configuredOrigins = (process.env.ALLOWED_ORIGINS || "").split(",").map((value) => value.trim()).filter(Boolean);
  const allowedOrigins = [...new Set([process.env.CLIENT_URL, ...configuredOrigins, "http://localhost:5173"].filter(Boolean))];
  if (!allowedOrigins.includes(origin)) {
    return res.status(403).json({ success: false, message: "Request origin is not allowed." });
  }
  return next();
};

module.exports = verifySameOrigin;
