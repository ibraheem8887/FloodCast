const jwt = require("jsonwebtoken");
if (!process.env.ADMIN_JWT_SECRET) {
  require('dotenv').config();
}
// --------------------------
// VERIFY NORMAL USER TOKEN
// --------------------------
const verifyUser = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ msg: "No token provided" });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ msg: "Invalid user token" });
  }
};

// --------------------------
// VERIFY ADMIN TOKEN
// --------------------------
const verifyAdmin = (req, res, next) => {
  console.log("=".repeat(60));
  console.log("🛡️  VERIFY ADMIN MIDDLEWARE - ENTERED");
  console.log("=".repeat(60));
  
  // 1. Log the request details
  console.log("📡 Request Details:");
  console.log("   URL:", req.originalUrl);
  console.log("   Method:", req.method);
  console.log("   Headers:", JSON.stringify(req.headers, null, 2));
  
  // 2. Extract token
  const authHeader = req.headers.authorization;
  console.log("🔑 Authorization Header:", authHeader || "MISSING");
  
  if (!authHeader) {
    console.log("❌ ERROR: No Authorization header found");
    return res.status(401).json({ msg: "No admin token provided" });
  }
  
  if (!authHeader.startsWith("Bearer ")) {
    console.log("❌ ERROR: Authorization header doesn't start with 'Bearer '");
    console.log("   Header value:", authHeader);
    return res.status(401).json({ msg: "Invalid token format" });
  }
  
  const token = authHeader.split(" ")[1];
  console.log("✅ Token extracted successfully");
  console.log("   Token length:", token.length, "characters");
  console.log("   Token first 50 chars:", token.substring(0, 50) + "...");
  console.log("   Token last 20 chars:", "..." + token.substring(token.length - 20));
  
  // 3. Check environment variables
  console.log("🌍 Environment Variables Check:");
  console.log("   ADMIN_JWT_SECRET exists:", !!process.env.ADMIN_JWT_SECRET);
  console.log("   ADMIN_JWT_SECRET value:", process.env.ADMIN_JWT_SECRET || "UNDEFINED");
  console.log("   ADMIN_JWT_SECRET length:", process.env.ADMIN_JWT_SECRET ? process.env.ADMIN_JWT_SECRET.length : 0);
  console.log("   JWT_SECRET exists:", !!process.env.JWT_SECRET);
  
  // 4. Try to decode without verification first
  try {
    const decodedWithoutVerify = jwt.decode(token);
    console.log("🔍 Token Decoded (without verification):");
    console.log("   Payload:", JSON.stringify(decodedWithoutVerify, null, 2));
    console.log("   Issued at (iat):", new Date(decodedWithoutVerify.iat * 1000).toISOString());
    console.log("   Expires at (exp):", new Date(decodedWithoutVerify.exp * 1000).toISOString());
    console.log("   Has role field:", 'role' in decodedWithoutVerify);
    console.log("   Role value:", decodedWithoutVerify.role || "NO ROLE FIELD");
  } catch (decodeErr) {
    console.log("⚠️  Cannot decode token (invalid format):", decodeErr.message);
  }
  
  // 5. Attempt verification
  console.log("🔐 Attempting JWT Verification...");
  
  try {
    console.log("   Trying to verify with ADMIN_JWT_SECRET...");
    console.log("   Secret being used:", process.env.ADMIN_JWT_SECRET);
    
    const decoded = jwt.verify(token, process.env.ADMIN_JWT_SECRET);
    
    console.log("🎉 SUCCESS! Token verified as ADMIN token!");
    console.log("   Decoded admin data:", JSON.stringify(decoded, null, 2));
    console.log("   Admin ID:", decoded.id);
    console.log("   Admin username:", decoded.username);
    console.log("   Admin role:", decoded.role || "NOT SPECIFIED");
    
    req.admin = decoded;
    
    console.log("✅ Middleware completed successfully");
    console.log("=".repeat(60));
    
    next();
    
  } catch (err) {
    console.log("❌ JWT Verification FAILED!");
    console.log("   Error Type:", err.name);
    console.log("   Error Message:", err.message);
    console.log("   Error Stack:", err.stack);
    
    // Try with user secret to see if it's a user token
    if (process.env.JWT_SECRET) {
      console.log("   Trying with JWT_SECRET (user secret)...");
      try {
        const userDecoded = jwt.verify(token, process.env.JWT_SECRET);
        console.log("   ⚠️  Token is a USER token, not ADMIN token!");
        console.log("   User data:", JSON.stringify(userDecoded, null, 2));
      } catch (userErr) {
        console.log("   ❌ Not a valid user token either:", userErr.message);
      }
    }
    
    console.log("=".repeat(60));
    
    return res.status(401).json({ 
      success: false,
      msg: "Invalid admin token",
      error: err.message,
      hint: "Make sure you're using a token from /api/admin/login, not /api/users/login"
    });
  }
};

module.exports = { verifyUser, verifyAdmin };
