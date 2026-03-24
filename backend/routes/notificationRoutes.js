const express = require("express");
const Notification = require("../models/Notification");
const protect = require("../middleware/authMiddleware");
const protectStaff = require("../middleware/staffAuth");

const router = express.Router();

// Citizen: list own notifications
router.get("/", protect, async (req, res) => {
  try {
    const list = await Notification.find({ citizenId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(30);
    res.json(list);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Citizen: mark own notifications as read
router.put("/read-all", protect, async (req, res) => {
  try {
    const result = await Notification.updateMany(
      { citizenId: req.user._id, read: false },
      { $set: { read: true } }
    );
    res.json({
      message: "Notifications marked as read",
      modifiedCount: result.modifiedCount || 0,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Citizen: clear own notifications
router.delete("/clear-all", protect, async (req, res) => {
  try {
    const result = await Notification.deleteMany({ citizenId: req.user._id });
    res.json({
      message: "Notifications cleared",
      deletedCount: result.deletedCount || 0,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Staff: list department notifications
router.get("/staff", protectStaff, async (req, res) => {
  try {
    const list = await Notification.find({
      audience: "staff",
      department: req.staff.department,
    })
      .sort({ createdAt: -1 })
      .limit(30);
    res.json(list);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Staff: mark department notifications as read
router.put("/staff/read-all", protectStaff, async (req, res) => {
  try {
    const result = await Notification.updateMany(
      {
        audience: "staff",
        department: req.staff.department,
        read: false,
      },
      { $set: { read: true } }
    );
    res.json({
      message: "Notifications marked as read",
      modifiedCount: result.modifiedCount || 0,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Staff: clear department notifications
router.delete("/staff/clear-all", protectStaff, async (req, res) => {
  try {
    const result = await Notification.deleteMany({
      audience: "staff",
      department: req.staff.department,
    });
    res.json({
      message: "Notifications cleared",
      deletedCount: result.deletedCount || 0,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
