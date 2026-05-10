// controllers/userController.js

const User = require("../models/User");
const Log = require("../models/Log");
const jwt = require("jsonwebtoken");

// ==========================================
// Register User (CNIC + Phone)
// ==========================================
exports.registerUser = async (req, res) => {
  try {
    const { name, cnic, phone, lat, lng } = req.body;

    if (!name || !cnic || !phone)
      return res.status(400).json({ msg: "Missing fields" });

    const existing = await User.findOne({ cnic });
    if (existing)
      return res.status(400).json({ msg: "User already exists" });

    const user = await User.create({
      name,
      cnic,
      phone,
      location: { lat, lng }
    });

    await Log.create({
      actorType: "user",
      actorId: user._id,
      action: "register",
      details: `User ${cnic} registered`
    });

    return res.json({ msg: "Registered successfully" });

  } catch (err) {
    console.error("REGISTER ERROR:", err);
    return res.status(500).json({ msg: "Server error" });
  }
};


// ==========================================
// Login User (CNIC + Phone)
// ==========================================
exports.loginUser = async (req, res) => {
  try {
    const { cnic, phone } = req.body;

    if (!cnic || !phone)
      return res.status(400).json({ msg: "Missing credentials" });

    const user = await User.findOne({ cnic, phone });
    if (!user)
      return res.status(401).json({ msg: "Invalid credentials" });

    const token = jwt.sign(
      { id: user._id, cnic: user.cnic },
      process.env.JWT_SECRET || "secret",
      { expiresIn: "7d" }
    );

    await Log.create({
      actorType: "user",
      actorId: user._id,
      action: "login",
      details: "User logged in"
    });

    return res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        cnic: user.cnic
      }
    });

  } catch (err) {
    console.error("LOGIN ERROR:", err);
    return res.status(500).json({ msg: "Server error" });
  }
};


// ==========================================
// ADMIN — Get All Users
// ==========================================
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-__v");
    res.json(users);
  } catch (err) {
    console.error("GET ALL USERS ERROR:", err);
    res.status(500).json({ msg: "Server error" });
  }
};


// ==========================================
// ADMIN — Get User By ID
// ==========================================
exports.getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-__v");
    if (!user) return res.status(404).json({ msg: "User not found" });

    res.json(user);
  } catch (err) {
    console.error("GET USER ERROR:", err);
    res.status(500).json({ msg: "Server error" });
  }
};


// ==========================================
// ADMIN — Update User
// ==========================================
exports.updateUser = async (req, res) => {
  try {
    const updates = req.body;
    const user = await User.findByIdAndUpdate(req.params.id, updates, {
      new: true
    });

    if (!user) return res.status(404).json({ msg: "User not found" });

    res.json(user);
  } catch (err) {
    console.error("UPDATE USER ERROR:", err);
    res.status(500).json({ msg: "Server error" });
  }
};


// ==========================================
// ADMIN — Delete User
// ==========================================
exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);

    if (!user) return res.status(404).json({ msg: "User not found" });

    res.json({ msg: "User deleted" });
  } catch (err) {
    console.error("DELETE USER ERROR:", err);
    res.status(500).json({ msg: "Server error" });
  }
};
