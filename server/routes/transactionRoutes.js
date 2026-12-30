const express = require("express");

const {
  getTransactions,
  addTransaction,
  deleteTransaction,
  bulkDeleteTransactions,
} = require("../controllers/transactionController");

const { protect, checkPermission, requireRoles } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", protect, requireRoles(["admin", "manager"]), getTransactions);

router.post("/", protect, requireRoles(["admin", "manager"]), addTransaction);

router.post("/bulk-delete", protect, requireRoles(["admin", "manager"]), checkPermission("modify_sales"), bulkDeleteTransactions);

router.delete("/:id", protect, requireRoles(["admin", "manager"]), checkPermission("modify_sales"), deleteTransaction);

module.exports = router;
