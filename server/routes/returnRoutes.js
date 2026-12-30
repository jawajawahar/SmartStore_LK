const express = require("express");
const router = express.Router();
const { getReturns, createReturn, deleteReturn, bulkDeleteReturns } = require("../controllers/returnController");
const { protect, checkPermission, requireRoles } = require("../middleware/authMiddleware");

// All routes are protected
router.route("/").get(protect, getReturns).post(protect, checkPermission("modify_sales"), createReturn);
router.post("/bulk-delete", protect, requireRoles(["admin", "manager"]), checkPermission("modify_sales"), bulkDeleteReturns);
router.delete("/:id", protect, requireRoles(["admin", "manager"]), checkPermission("modify_sales"), deleteReturn);

module.exports = router;
