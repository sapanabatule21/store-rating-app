const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const { addRating } = require("../controllers/ratingController");

// Get user's rating for a store
const getUserRating = (req, res) => {
  const db = require("../config/db");
  const { storeId } = req.params;
  const userId = req.user.id;

  const sql = "SELECT rating FROM ratings WHERE user_id = ? AND store_id = ?";
  
  db.query(sql, [userId, storeId], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ rating: result.length > 0 ? result[0].rating : null });
  });
};

router.post("/submit", authMiddleware, addRating);
router.get("/user/:storeId", authMiddleware, getUserRating);

module.exports = router;