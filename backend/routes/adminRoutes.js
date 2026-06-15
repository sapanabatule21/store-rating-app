const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const {
  getDashboardStats,
  getAllUsers,
  getAllStores,
  addUser,
  getUserById,
  addStore,
  updateStore,
  deleteStore,
  getStoreById
} = require("../controllers/adminController");

// Dashboard
router.get("/dashboard", authMiddleware, roleMiddleware("ADMIN"), getDashboardStats);

// Users
router.get("/users", authMiddleware, roleMiddleware("ADMIN"), getAllUsers);
router.post("/users", authMiddleware, roleMiddleware("ADMIN"), addUser);
router.get("/user/:id", authMiddleware, roleMiddleware("ADMIN"), getUserById);

// Stores
router.get("/stores", authMiddleware, roleMiddleware("ADMIN"), getAllStores);
router.post("/stores", authMiddleware, roleMiddleware("ADMIN"), addStore);
router.put("/stores/:id", authMiddleware, roleMiddleware("ADMIN"), updateStore);
router.delete("/stores/:id", authMiddleware, roleMiddleware("ADMIN"), deleteStore);
router.get("/stores/:id", authMiddleware, roleMiddleware("ADMIN"), getStoreById);

module.exports = router;