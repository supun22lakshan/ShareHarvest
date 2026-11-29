const express = require("express");
const asyncHandler = require("../middleware/asyncHandler");
const {
  getDonations,
  getDonationStats,
  getDonationById,
  createDonation,
  updateDonation,
  deleteDonation,
  updateDonationStatus,
} = require("../controllers/donationController");

const router = express.Router();

router.get("/stats/summary", asyncHandler(getDonationStats));
router.route("/").get(asyncHandler(getDonations)).post(asyncHandler(createDonation));
router.route("/:id").get(asyncHandler(getDonationById)).put(asyncHandler(updateDonation)).delete(asyncHandler(deleteDonation));
router.patch("/:id/status", asyncHandler(updateDonationStatus));

module.exports = router;
