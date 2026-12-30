const express = require("express");
const router = express.Router();

const { protect, requireRoles } = require("../middleware/authMiddleware");
const { getAuditLogs, deleteAuditLog, bulkDeleteAuditLogs } = require("../controllers/auditController");

// Get audit logs history (protected)
router.get("/", protect, requireRoles(["admin", "manager"]), getAuditLogs);

// Delete audit logs (admin only)
router.post("/bulk-delete", protect, requireRoles(["admin"]), bulkDeleteAuditLogs);
router.delete("/:id", protect, requireRoles(["admin"]), deleteAuditLog);

module.exports = router;
