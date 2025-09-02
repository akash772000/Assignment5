const express = require("express");
const verifyAuth = require("../middleware/auth");
const checkRole = require("../middleware/role");

const taskController = require("../controller/taskController");

const router = express.Router();

// ================== Task Creation ==================
router.post(
  "/new",
  verifyAuth,
  checkRole("superadmin", "admin", "manager"),
 taskController.addTask
);

// ================== Fetch All Tasks ==================
router.get(
  "/list",
  verifyAuth,
  checkRole("superadmin", "admin", "manager", "employee"),
  taskController.fetchAllTasks
);

// ================== Fetch Single Task ==================
router.get(
  "/detail/:id",
  verifyAuth,
  checkRole("superadmin", "admin", "manager", "employee"),
  taskController.fetchTaskById
);

// ================== Modify Task ==================
router.put(
  "/edit/:id",
  verifyAuth,
  checkRole("superadmin", "admin", "manager", "employee"),
  taskController.modifyTask
);

// ================== Remove Task ==================
router.delete(
  "/remove/:id",
  verifyAuth,
  checkRole("superadmin", "admin", "manager"),
  taskController.removeTask
);

module.exports = router;
