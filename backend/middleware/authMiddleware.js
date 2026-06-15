const jwt = require("jsonwebtoken");

const authMiddleware = (req, res, next) => {
  try {
   
    const token = req.headers.authorization?.split(" ")[1];
    
    console.log("Token received:", token ? "Yes" : "No");
    
    if (!token) {
      return res.status(401).json({ message: "No token provided" });
    }
    
   
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    console.log("Decoded user:", decoded);
    
  
    req.user = decoded;
    
    next();
  } catch (error) {
    console.error("Auth error:", error.message);
    return res.status(401).json({ message: "Invalid token" });
  }
};

module.exports = authMiddleware;