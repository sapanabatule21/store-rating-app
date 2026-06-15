const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../config/db");

const register = async (req, res) => {
  try {
    const { name, email, password, address } = req.body;

    // Name Validation
    if (!name || name.length < 20 || name.length > 60) {
      return res.status(400).json({
        message: "Name must be between 20 and 60 characters",
      });
    }

    // Email Validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      return res.status(400).json({
        message: "Invalid Email",
      });
    }

    // Password Validation
    const passwordRegex =
      /^(?=.*[A-Z])(?=.*[!@#$%^&*])[A-Za-z\d!@#$%^&*]{8,16}$/;

    if (!passwordRegex.test(password)) {
      return res.status(400).json({
        message:
          "Password must contain 1 uppercase letter and 1 special character",
      });
    }

    // Address Validation
    if (!address || address.length > 400) {
      return res.status(400).json({
        message: "Address max length is 400 characters",
      });
    }

    // Check Existing Email
    db.query(
      "SELECT * FROM users WHERE email=?",
      [email],
      async (err, result) => {
        if (err) return res.status(500).json(err);

        if (result.length > 0) {
          return res.status(400).json({
            message: "Email already exists",
          });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const sql =
          "INSERT INTO users(name,email,password,address,role) VALUES(?,?,?,?,?)";

        db.query(
          sql,
          [name, email, hashedPassword, address, "USER"],
          (err, result) => {
            if (err) {
              return res.status(500).json(err);
            }

            res.status(201).json({
              message: "User Registered Successfully",
            });
          }
        );
      }
    );
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};


const login = (req, res) => {
  const { email, password } = req.body;

  const sql = "SELECT * FROM users WHERE email = ?";

  db.query(sql, [email], async (err, result) => {
    if (err) {
      return res.status(500).json(err);
    }

    if (result.length === 0) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const user = result[0];

    const isMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid Password",
      });
    }

    const token = jwt.sign(
      {
        id: user.id,
        role: user.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d",
      }
    );

    res.status(200).json({
      message: "Login Successful",
      token,
      role: user.role,
    });
  });
};


// Update Password
const updatePassword = async (req, res) => {
  const { oldPassword, newPassword } = req.body;
  const userId = req.user.id;

  console.log("=== UPDATE PASSWORD ===");
  console.log("User ID:", userId);
  console.log("Old Password provided:", oldPassword ? "Yes" : "No");
  console.log("New Password provided:", newPassword ? "Yes" : "No");

  // Validation
  if (!oldPassword || !newPassword) {
    return res.status(400).json({ message: "Both old and new password are required" });
  }

  const passwordRegex = /^(?=.*[A-Z])(?=.*[!@#$%^&*])[A-Za-z\d!@#$%^&*]{8,16}$/;
  
  if (!passwordRegex.test(newPassword)) {
    return res.status(400).json({
      message: "Password must be 8-16 characters with 1 uppercase and 1 special character"
    });
  }

  // Get current user
  db.query("SELECT * FROM users WHERE id = ?", [userId], async (err, result) => {
    if (err) {
      console.error("DB Error:", err);
      return res.status(500).json({ error: err.message });
    }
    
    if (result.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }
    
    const user = result[0];
    const isMatch = await bcrypt.compare(oldPassword, user.password);
    
    if (!isMatch) {
      console.log("Old password does not match");
      return res.status(401).json({ message: "Current password is incorrect" });
    }
    
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    
    db.query("UPDATE users SET password = ? WHERE id = ?", [hashedPassword, userId], (err) => {
      if (err) {
        console.error("Update error:", err);
        return res.status(500).json({ error: err.message });
      }
      console.log("Password updated successfully for user:", userId);
      res.json({ message: "Password updated successfully" });
    });
  });
};


module.exports = {
  register,
  login,
  updatePassword
};