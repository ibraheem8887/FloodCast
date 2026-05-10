const Admin = require("../models/Admin");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Log = require("../models/Log");


exports.loginAdmin = async (req, res) => {
  try {
    console.log("🔐 ADMIN LOGIN ATTEMPT");
    console.log("Request body:", req.body);
    
    const { username, password } = req.body;
    
    if (!username || !password) {
      console.log("❌ Missing username or password");
      return res.status(400).json({ msg: "Missing fields" });
    }

    console.log("🔍 Searching for admin with username:", username);
    
    const admin = await Admin.findOne({ username });
    
    console.log("Admin found:", admin ? "YES" : "NO");
    
    if (!admin) {
      console.log("❌ Admin not found in database");
      return res.status(401).json({ msg: "Invalid credentials" });
    }

    console.log("🔑 Comparing password...");
    console.log("Provided password:", password);
    console.log("Stored hash:", admin.password);
    
    const match = await bcrypt.compare(password, admin.password);
    
    console.log("Password match:", match);
    
    if (!match) {
      console.log("❌ Password doesn't match");
      return res.status(401).json({ msg: "Invalid credentials" });
    }

    console.log("✅ Admin authenticated successfully");
    
    const token = jwt.sign(
      { 
        id: admin._id, 
        username: admin.username,
        role: "admin" 
      },
      process.env.ADMIN_JWT_SECRET || process.env.JWT_SECRET || "adminsecret",
      { expiresIn: "7d" }
    );

    console.log("🎉 Token created for admin:", admin.username);

    await Log.create({
      actorType: "admin",
      actorId: admin._id,
      action: "login",
      details: "Admin logged in"
    });

    res.json({
      success: true,
      token,
      admin: { 
        id: admin._id, 
        username: admin.username,
        role: "admin" 
      }
    });

  } catch (err) {
    console.error("ADMIN LOGIN ERROR:", err);
    res.status(500).json({ 
      success: false,
      msg: "Server error",
      error: err.message 
    });
  }
};