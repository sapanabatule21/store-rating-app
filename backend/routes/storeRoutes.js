const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");

const {
  addStore,
  getStores,
  getStoresWithRating
} = require("../controllers/storeController");

router.post("/add", authMiddleware, addStore);
router.get("/all", authMiddleware, getStores);
router.get("/with-rating", authMiddleware, getStoresWithRating);

module.exports = router;