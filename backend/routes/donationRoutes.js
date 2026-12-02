const express = require("express");
const asyncHandler = require("../middleware/asyncHandler");
const { requireAuth, allowRoles } = require("../middleware/authMiddleware");
const optionalAuth = require("../middleware/optionalAuth");
const {
  getDonations, getDonationStats, getDonationById, createDonation,
  updateDonation, deleteDonation, updateDonationStatus, getMyDonations,
} = require("../controllers/donationController");

const router = express.Router();
router.get("/stats/summary", asyncHandler(getDonationStats));
router.get("/mine", requireAuth, allowRoles("PROVIDER"), asyncHandler(getMyDonations));
router.route("/").get(asyncHandler(getDonations)).post(requireAuth, allowRoles("PROVIDER"), asyncHandler(createDonation));
router.route("/:id").get(optionalAuth, asyncHandler(getDonationById))
  .put(requireAuth, allowRoles("PROVIDER"), asyncHandler(updateDonation))
  .delete(requireAuth, allowRoles("PROVIDER"), asyncHandler(deleteDonation));
router.patch("/:id/status", requireAuth, asyncHandler(updateDonationStatus));

module.exports = router;
