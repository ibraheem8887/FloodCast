const express = require("express");
const router = express.Router();

const { verifyAdmin } = require("../middleware/auth");

const {
  registerUser,
  loginUser,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser
} = require("../controllers/userController");


// ------------------------------
// Public Routes (No Auth)
// ------------------------------
// PUBLIC ROUTES FIRST
router.post("/register", registerUser);
router.post("/login", loginUser);

// THEN ADMIN ROUTES
router.get("/all", verifyAdmin, getAllUsers);
router.get("/user/:id", verifyAdmin, getUserById);
router.put("/user/:id", verifyAdmin, updateUser);
router.delete("/user/:id", verifyAdmin, deleteUser);


module.exports = router;
