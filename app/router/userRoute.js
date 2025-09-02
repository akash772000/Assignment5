const express = require("express");

const verifyAuth = require("../middleware/auth");
const checkRole = require("../middleware/role");
const userCtrl = require("../controller/userController");

const router = express.Router();

// ================== List Users ==================
router.get(
  "/all",
  verifyAuth,
  checkRole("superadmin", "admin"),
  userCtrl.fetchUsers
);

// ================== Update Role ==================
router.put(
  "/:id/set-role",
  verifyAuth,
  checkRole("superadmin"),
  userCtrl.updateUserRole
);

// ================== Update Active/Inactive Status ==================
router.put(
  "/:id/set-status",
  verifyAuth,
  checkRole("superadmin"),
  userCtrl.toggleStatus
);

// ================== Map Employee to Manager ==================
router.post(
  "/map-employee",
  verifyAuth,
  checkRole("superadmin", "admin"),
  userCtrl.mapEmployeeToManager
);

module.exports = router;
