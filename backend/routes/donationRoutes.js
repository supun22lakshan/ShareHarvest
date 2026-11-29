const express = require("express");
const asyncHandler = require("../middleware/asyncHandler");
const {
  asyncHandler(getDonations),
  asyncHandler(getDonationStats),
  asyncHandler(getDonationById),
  asyncHandler(createDonation),
  asyncHandler(updateDonation),
  asyncHandler(deleteDonation),
  asyncHandler(updateDonation)Status,
} = require("../controllers/donationController");

const router = express.Router();

router.get("/stats/summary", asyncHandler(getDonationStats));
router.route("/").get(asyncHandler(getDonations)).post(asyncHandler(createDonation));
router.route("/:id").get(asyncHandler(getDonationById)).put(asyncHandler(updateDonation)).delete(asyncHandler(deleteDonation));
router.patch("/:id/status", asyncHandler(updateDonation)Status);

module.exports = router;
