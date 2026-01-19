const express = require("express");
const {
  registerAdmin,
  loginAdmin,
  refreshAccessToken,
  logoutAdmin,
} = require("../controller/AdminController");
const authMiddlware = require("../middlware/authMiddlware");
const router = express.Router();

router.post("/register", registerAdmin);
router.post("/login", loginAdmin);
router.post("/refresh", refreshAccessToken);
router.post("/logout", authMiddlware, logoutAdmin);

module.exports = router;
