const express = require("express");
const asyncHandler = require("../middleware/asyncHandler");
const createRateLimiter = require("../middleware/rateLimiter");
const { requireAuth } = require("../middleware/authMiddleware");
const { register, login, getMe, logout } = require("../controllers/authController");

const router = express.Router();
const loginLimiter = createRateLimiter({ scope: "auth-login", limit: 10, windowMs: 15 * 60 * 1000 });
const registerLimiter = createRateLimiter({ scope: "auth-register", limit: 5, windowMs: 60 * 60 * 1000 });

router.post("/register", registerLimiter, asyncHandler(register));
router.post("/login", loginLimiter, asyncHandler(login));
router.get("/me", requireAuth, getMe);
router.post("/logout", logout);
module.exports = router;
