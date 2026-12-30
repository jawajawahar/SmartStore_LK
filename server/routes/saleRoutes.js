const express = require("express");

const { createSale, getSales, deleteSale, bulkDeleteSales } = require("../controllers/saleController");

const { protect, requireRoles, checkPermission } = require("../middleware/authMiddleware");

const router = express.Router();

// Routes
router.post("/", protect, createSale);

router.post("/bulk-delete", protect, requireRoles(["admin", "manager"]), checkPermission("modify_sales"), bulkDeleteSales);

router.get("/", protect, getSales);

router.delete("/:id", protect, requireRoles(["admin", "manager"]), checkPermission("modify_sales"), deleteSale);

module.exports = router;
