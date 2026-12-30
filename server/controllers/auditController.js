const AuditLog = require("../models/AuditLog");

// @desc    Get all audit logs (restricted to admin/manager)
// @route   GET /api/audit-logs
// @access  Private
const getAuditLogs = async (req, res) => {
  try {
    const userRole = req.user.role;
    if (userRole !== "admin" && userRole !== "manager") {
      return res.status(403).json({ message: "Access denied. Only managers and admins can access audit logs." });
    }

    const logs = await AuditLog.find()
      .populate("user", "name email role")
      .sort({ createdAt: -1 })
      .limit(200); // Return up to 200 logs for review

    res.status(200).json(logs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a single audit log (admin only)
// @route   DELETE /api/audit-logs/:id
// @access  Private (admin)
const deleteAuditLog = async (req, res) => {
  try {
    const log = await AuditLog.findById(req.params.id);
    if (!log) {
      return res.status(404).json({ message: "Audit log not found" });
    }
    await log.deleteOne();
    res.status(200).json({ message: "Audit log deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Bulk delete audit logs (admin only)
// @route   POST /api/audit-logs/bulk-delete
// @access  Private (admin)
const bulkDeleteAuditLogs = async (req, res) => {
  try {
    const { ids } = req.body;
    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ message: "No audit log IDs provided for deletion" });
    }

    const result = await AuditLog.deleteMany({ _id: { $in: ids } });
    if (result.deletedCount === 0) {
      return res.status(404).json({ message: "No audit logs found to delete" });
    }

    res.status(200).json({
      message: `${result.deletedCount} audit log(s) deleted successfully`,
      deletedCount: result.deletedCount,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getAuditLogs,
  deleteAuditLog,
  bulkDeleteAuditLogs,
};
