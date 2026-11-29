require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDatabase = require("./config/db");
const donationRoutes = require("./routes/donationRoutes");
const authRoutes = require("./routes/authRoutes");
const reportRoutes = require("./routes/reportRoutes");
const ProviderReport = require("./models/ProviderReport");
const errorMiddleware = require("./middleware/errorMiddleware");
const RateLimitCounter = require("./models/RateLimitCounter");
const verifySameOrigin = require("./middleware/verifySameOrigin");

const app = express();
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  throw new Error("JWT_SECRET must be configured with at least 32 characters before starting the API.");
}

// The API runs behind one trusted hosting proxy in production (Render).
app.set("trust proxy", 1);

const port = process.env.PORT || 5001;
const configuredOrigins = (process.env.ALLOWED_ORIGINS || "").split(",").map((origin) => origin.trim()).filter(Boolean);
const allowedOrigins = [...new Set([process.env.CLIENT_URL, ...configuredOrigins, "http://localhost:5173"].filter(Boolean))];

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(Object.assign(new Error("Origin is not allowed by CORS."), { status: 403 }));
  },
  credentials: true,
}));
app.use(verifySameOrigin);
app.use(express.json({ limit: "100kb" }));

app.get("/api/health", (req, res) => res.json({ success: true, message: "ShareHarvest API is running." }));
app.use("/api/auth", authRoutes);
app.use("/api/donations", donationRoutes);
app.use("/api/reports", reportRoutes);
app.use((req, res) => res.status(404).json({ success: false, message: "API route not found." }));
app.use(errorMiddleware);

connectDatabase()
  .then(() => Promise.all([RateLimitCounter.createIndexes(), ProviderReport.createIndexes()]))
  .then(() => app.listen(port, () => console.log(`ShareHarvest API listening on port ${port}`)))
  .catch((error) => {
    console.error(`Database connection failed: ${error.message}`);
    process.exit(1);
  });

module.exports = app;
