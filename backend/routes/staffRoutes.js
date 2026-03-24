const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Authority = require("../models/Staff");
const upload = require("../middleware/uploadMiddleware");
const protectStaff = require("../middleware/staffAuth");

const router = express.Router();
const normalizeEmail = (value = "") => value.trim().toLowerCase();
const looksLikeBcryptHash = (value = "") => /^\$2[aby]\$\d{2}\$/.test(value);
const sanitizeAuthority = (authority) => {
  const safeAuthority = authority.toObject ? authority.toObject() : { ...authority };
  delete safeAuthority.password;
  return safeAuthority;
};

// 🔹 GET STAFF PROFILE
router.get("/profile", protectStaff, async (req, res) => {
  try {
    res.json(req.staff);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

// 🔹 UPDATE STAFF PROFILE
router.put("/profile", protectStaff, async (req, res) => {
  try {
    const { name, phone, password } = req.body;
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

    const rawPassword = String(password || "").trim();
    if (rawPassword) {
      updates.password = await bcrypt.hash(rawPassword, 10);
    }

    const authority = await Authority.findByIdAndUpdate(
      req.staff._id,
      updates,
      { new: true, runValidators: true }
    ).select("-password");

    res.json({
      message: "Profile updated successfully",
      authority: sanitizeAuthority(authority),
    });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});


// 🔹 REGISTER AUTHORITY WITH CERTIFICATE
router.post(
  "/register",
  upload.single("certificate"),
  async (req, res) => {
    try {
      const {
        name,
        email,
        password,
        phone,
        department,
        employeeId,
      } = req.body;

      const normalizedEmail = normalizeEmail(email);
      const rawPassword = String(password || "");

      const existing = await Authority.findOne({ email: normalizedEmail });
      if (existing) {
        return res.status(400).json({ message: "Authority already exists" });
      }

      const hashedPassword = await bcrypt.hash(rawPassword, 10);

      const authority = new Authority({
        name,
        email: normalizedEmail,
        phone,
        department,
        employeeId,
        // Store URL-friendly relative path
        certificate: req.file ? `uploads/${req.file.filename}` : "",
        password: hashedPassword,
        status: "pending",
      });

      await authority.save();

      res.json({
        message:
          "Registration successful. Waiting for admin approval.",
      });

    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "Server error" });
    }
  }
);


// 🔹 LOGIN AUTHORITY (Only if Approved)
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const normalizedEmail = normalizeEmail(email);
    const rawPassword = String(password || "");

    const authority = await Authority.findOne({ email: normalizedEmail });

    if (!authority) {
      return res.status(400).json({ message: "Invalid email" });
    }

    // 🔥 IMPORTANT CHECK
    if (authority.status !== "approved") {
      return res.status(403).json({
        message:
          "Your account is pending admin approval.",
      });
    }

    const storedPassword = String(authority.password || "");
    let isMatch = false;

    if (looksLikeBcryptHash(storedPassword)) {
      isMatch = await bcrypt.compare(rawPassword, storedPassword);
    } else if (storedPassword) {
      // Allow older plaintext staff passwords and upgrade them after a successful login.
      isMatch = rawPassword === storedPassword;
      if (isMatch) {
        authority.password = await bcrypt.hash(rawPassword, 10);
        await authority.save();
      }
    }

    if (!isMatch) {
      return res.status(400).json({ message: "Invalid password" });
    }

    const token = jwt.sign(
      { id: authority._id, role: authority.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({
      message: "Login successful",
      token,
      authority: sanitizeAuthority(authority),
    });

  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
