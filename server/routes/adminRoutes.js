const express = require("express");
const router = express.Router();
const { protect, requireRoles } = require("../middleware/authMiddleware");
const { getRecordCounts, clearRecords } = require("../controllers/adminController");

// Strictly admin-only endpoints
router.get("/record-counts", protect, requireRoles(["admin"]), getRecordCounts);
router.post("/clear-records", protect, requireRoles(["admin"]), clearRecords);

module.exports = router;
