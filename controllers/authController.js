const User = require('../models/User');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const register = async (req, res) => {
  try {
    const { name, username, email, password } = req.body;

    // 🔍 Validate input
    if (!username || !email || !password) {
      return res.status(400).json({
        message: "Username, email and password are required",
      });
    }

    // 🔍 Check existing user
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        message: "Email already exists ❌",
      });
    }

    // 🔐 Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // 👤 Create user
    const newUser = new User({
      name: name ?? "", // ✅ safe
      username,
      email,
      password: hashedPassword,
    });

    // 💾 Save user
    const savedUser = await newUser.save();

    // 🧹 Remove password
    const { password: _, ...userData } = savedUser._doc;

    res.status(201).json({
      message: "User registered successfully ✅",
      user: userData,
    });

  } catch (err) {
    console.error("🔥 REGISTER ERROR:", err); // ✅ IMPORTANT

    res.status(500).json({
      message: "Server error",
    });
  }
};
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 🔍 Validation
    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    // 🔍 Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    // 🔐 Check password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({
        message: "Wrong password",
      });
    }

    // 🔑 Generate token
    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" } // 🔥 important
    );

    // 🧹 Remove password
    const { password: _, ...userData } = user._doc;

    res.status(200).json({
      message: "Login successful ✅",
      user: userData,
      token,
    });

  } catch (err) {
    console.error("🔥 LOGIN ERROR:", err);

    res.status(500).json({
      message: "Server error",
    });
  }
};


module.exports = { register , login };