const express = require("express");
const auth = require("../middleware/auth");
const permit = require("../middleware/role");
const taskController = require("../controller/taskController");

const router = express.Router();

// ================== Add Task ==================
// superadmin, manager can assign tasks
router.post(
  "/",
  auth,
  permit("superadmin", "manager"),
  taskController.addTask
);

// ================== Get All Tasks ==================
// superadmin → all
// manager → own assigned
// employee → own received
router.get("/", auth, taskController.fetchAllTasks);

// ================== Get Task by ID ==================
router.get("/:id", auth, taskController.fetchTaskById);

// ================== Update Task ==================
// employee → can update status only
// manager → can update own assigned tasks
// superadmin → can update any
router.patch("/:id", auth, taskController.modifyTask);

// ================== Delete Task ==================
// superadmin → can delete any
// manager → can delete only tasks they assigned
// employee → not allowed
router.delete("/:id", auth, taskController.removeTask);

module.exports = router;
