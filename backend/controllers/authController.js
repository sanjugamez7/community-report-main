const User = require("../models/Citizen");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const sanitizeUser = (user) => {
  const safeUser = user.toObject ? user.toObject() : { ...user };
  delete safeUser.password;
  return safeUser;
};

// 🔹 CITIZEN REGISTER
exports.registerUser = async (req, res) => {
  try {
    const { name, email, password, phone, address, wardNumber, verificationIdType } = req.body;
    const normalizedEmail = (email || "").trim().toLowerCase();

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(400).json({ message: "Citizen already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new User({
      name,
      email: normalizedEmail,
      phone,
      address,
      wardNumber,
      password: hashedPassword,
      verificationIdType, // ✅ ADD THIS (VERY IMPORTANT)
      // Store URL-friendly relative path for frontend previewing
      verificationIdImage: req.file ? `uploads/${req.file.filename}` : "",
      status: "pending",
    });

    await newUser.save();

    res.json({
      message: "Registration successful. Waiting for admin approval.",
    });

  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
};


// 🔹 CITIZEN LOGIN
exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    const normalizedEmail = (email || "").trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      return res.status(400).json({ message: "Invalid email" });
    }

    // ✅ APPROVAL CHECK
    if (user.status !== "approved") {
      return res.status(403).json({
        message: "Your account is pending admin approval.",
      });
    }

    if (user.isActive === false) {
      return res.status(403).json({
        message: "Your account is deactivated. Please contact admin.",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({ message: "Invalid password" });
    }

    const token = jwt.sign(
      { id: user._id, role: "citizen" },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({
      message: "Login successful",
      token,
      user: sanitizeUser(user),
    });

  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// 🔹 CITIZEN PROFILE
exports.getProfile = async (req, res) => {
  try {
    res.json(req.user);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// 🔹 UPDATE CITIZEN PROFILE
exports.updateProfile = async (req, res) => {
  try {
    const { name, phone, address, password } = req.body;
    const updates = {};

    if (typeof name === "string") {
      const trimmedName = name.trim();
      if (!trimmedName) {
        return res.status(400).json({ message: "Name cannot be empty" });
      }
      updates.name = trimmedName;
    }

    if (typeof phone === "string") {
      const trimmedPhone = phone.trim();
      if (!trimmedPhone) {
        return res.status(400).json({ message: "Phone number cannot be empty" });
      }
      updates.phone = trimmedPhone;
    }

    if (typeof address === "string") {
      const trimmedAddress = address.trim();
      if (!trimmedAddress) {
        return res.status(400).json({ message: "Address cannot be empty" });
      }
      updates.address = trimmedAddress;
    }

    const rawPassword = String(password || "").trim();
    if (rawPassword) {
      updates.password = await bcrypt.hash(rawPassword, 10);
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      updates,
      { new: true, runValidators: true }
    ).select("-password");

    res.json({
      message: "Profile updated successfully",
      user: sanitizeUser(user),
    });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};
