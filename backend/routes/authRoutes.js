const express = require("express");
const router = express.Router();

const {
  register,
  login,
  updatePassword
} = require("../controllers/authController");

const authMiddleware = require("../middleware/authMiddleware");


router.get("/test", (req, res) => {
  res.json({ message: "Auth routes working!" });
});

router.post("/register", register);
router.post("/login", login);
router.put("/update-password", authMiddleware, updatePassword);

module.exports = router;