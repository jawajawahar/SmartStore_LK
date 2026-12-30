const bcrypt = require("bcryptjs");
const User = require("../models/User");
const Product = require("../models/Product");
const Customer = require("../models/Customer");
const Supplier = require("../models/Supplier");
const Sale = require("../models/Sale");
const Debt = require("../models/Debt");
const SupplierPayable = require("../models/SupplierPayable");
const Expense = require("../models/Expense");
const Transaction = require("../models/Transaction");
const Return = require("../models/Return");
const PurchaseOrder = require("../models/PurchaseOrder");
const AuditLog = require("../models/AuditLog");
const ActivityLog = require("../models/ActivityLog");
const Category = require("../models/Category");
const Brand = require("../models/Brand");
const { logAudit } = require("../utils/auditLogger");

const COLLECTION_MAP = {
  products: { label: "Products", model: Product },
  customers: { label: "Customers", model: Customer },
  suppliers: { label: "Suppliers", model: Supplier },
  sales: { label: "Sales History", model: Sale },
  debts: { label: "Debts", model: Debt },
  supplierPayables: { label: "Supplier Payables", model: SupplierPayable },
  expenses: { label: "Expenses", model: Expense },
  transactions: { label: "Transactions", model: Transaction },
  returns: { label: "Returns", model: Return },
  purchaseOrders: { label: "Purchase Orders", model: PurchaseOrder },
  auditLogs: { label: "Audit Logs", model: AuditLog },
  activityLogs: { label: "Activity Logs", model: ActivityLog },
  categories: { label: "Categories", model: Category },
  brands: { label: "Brands", model: Brand },
};

// @desc    Get counts of all clearable collections (Admin only)
// @route   GET /api/admin/record-counts
// @access  Private (Admin only)
const getRecordCounts = async (req, res) => {
  try {
    const entries = await Promise.all(
      Object.entries(COLLECTION_MAP).map(async ([key, cfg]) => {
        const count = await cfg.model.countDocuments();
        return { key, label: cfg.label, count };
      })
    );
    const userCount = await User.countDocuments();
    res.status(200).json({ collections: entries, preservedUsers: userCount });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Clear selected or all non-user database records (Admin only + password + phrase)
// @route   POST /api/admin/clear-records
// @access  Private (Admin only)
const clearRecords = async (req, res) => {
  try {
    const { password, confirmation, collections } = req.body;

    if (!password || typeof password !== "string") {
      return res.status(400).json({ message: "Admin password is required to confirm this action." });
    }

    if (confirmation !== "DELETE ALL") {
      return res.status(400).json({ message: 'Confirmation phrase must match "DELETE ALL" exactly.' });
    }

    if (!Array.isArray(collections) || collections.length === 0) {
      return res.status(400).json({ message: "Please select at least one table to clear." });
    }

    // Re-verify the requesting admin's password
    const adminUser = await User.findById(req.user.id);
    if (!adminUser || adminUser.role !== "admin") {
      return res.status(403).json({ message: "Only an administrator can clear database records." });
    }

    const isMatch = await bcrypt.compare(password, adminUser.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Incorrect admin password. Operation aborted." });
    }

    const clearAll = collections.includes("all");
    const targetKeys = clearAll
      ? Object.keys(COLLECTION_MAP)
      : collections.filter((k) => Object.prototype.hasOwnProperty.call(COLLECTION_MAP, k));

    if (targetKeys.length === 0) {
      return res.status(400).json({ message: "No valid collections specified." });
    }

    const summary = {};
    let totalDeleted = 0;

    for (const key of targetKeys) {
      const cfg = COLLECTION_MAP[key];
      const result = await cfg.model.deleteMany({});
      summary[key] = result.deletedCount || 0;
      totalDeleted += result.deletedCount || 0;
    }

    // Always write a fresh audit record documenting the wipe (User records are always preserved)
    await logAudit({
      req,
      action: "delete",
      entity: "Database",
      description: `Admin database clear executed (${clearAll ? "ALL non-user collections" : targetKeys.join(", ")}). ${totalDeleted} record(s) removed. User accounts preserved.`,
      changes: summary,
    }).catch((err) => console.error("Clear records audit log failed:", err));

    res.status(200).json({
      message: `Cleared ${totalDeleted} record(s) successfully. All user/role accounts were preserved.`,
      totalDeleted,
      summary,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getRecordCounts,
  clearRecords,
};
