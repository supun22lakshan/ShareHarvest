const express = require("express");
const asyncHandler = require("../middleware/asyncHandler");
const { requireAuth, allowRoles } = require("../middleware/authMiddleware");
const { createProviderReport, getProviderReports, reviewProviderReport } = require("../controllers/reportController");

const router = express.Router();

router.post("/", requireAuth, allowRoles("RECIPIENT"), asyncHandler(createProviderReport));
router.get("/admin", requireAuth, allowRoles("ADMIN"), asyncHandler(getProviderReports));
router.patch("/admin/:id", requireAuth, allowRoles("ADMIN"), asyncHandler(reviewProviderReport));

module.exports = router;
