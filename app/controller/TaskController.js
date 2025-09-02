const User = require("../model/userModel");
const Task = require("../model/taskModel");

class TaskController {
  // ================== Add New Task ==================
  async addTask(req, res) {
    try {
      const { title, description, priority, assignedTo, dueDate } = req.body;

      const targetUser = await User.findById(assignedTo);
      if (!targetUser) {
        return res.status(404).json({ message: "Target employee not found" });
      }

      if (targetUser.role !== "employee") {
        return res
          .status(400)
          .json({ message: "Tasks can only be assigned to employees" });
      }

      // Admins cannot directly assign
      if (req.user.role === "admin") {
        return res
          .status(403)
          .json({ message: "Admins cannot assign tasks to employees" });
      }

      // Managers can only assign to their team
      if (req.user.role === "manager") {
        if (
          !targetUser.manager ||
          targetUser.manager.toString() !== req.user._id.toString()
        ) {
          return res
            .status(403)
            .json({ message: "You can only assign to your own employees" });
        }
      }

      const newTask = await Task.create({
        title,
        description,
        priority,
        assignedBy: req.user._id,
        assignedTo,
        dueDate,
      });

      return res
        .status(201)
        .json({ message: "Task successfully created", task: newTask });
    } catch (error) {
      return res.status(500).json({
        message: "Error creating task",
        error: error.message,
      });
    }
  }

  // ================== Get All Tasks ==================
  async fetchAllTasks(req, res) {
    try {
      const filter = {};

      if (req.user.role === "manager") {
        filter.assignedBy = req.user._id;
      } else if (req.user.role === "employee") {
        filter.assignedTo = req.user._id;
      }

      const taskList = await Task.find(filter)
        .populate("assignedBy", "name email role")
        .populate("assignedTo", "name email role");

      return res.json(taskList);
    } catch (error) {
      return res.status(500).json({
        message: "Failed to fetch tasks",
        error: error.message,
      });
    }
  }

  // ================== Get Task by ID ==================
  async fetchTaskById(req, res) {
    try {
      const taskId = req.params.id;
      const task = await Task.findById(taskId)
        .populate("assignedBy", "name email role")
        .populate("assignedTo", "name email role");

      if (!task) {
        return res.status(404).json({ message: "Task not found" });
      }

      if (
        req.user.role === "employee" &&
        task.assignedTo._id.toString() !== req.user._id.toString()
      ) {
        return res.status(403).json({ message: "Not authorized" });
      }

      if (
        req.user.role === "manager" &&
        task.assignedBy._id.toString() !== req.user._id.toString()
      ) {
        return res.status(403).json({ message: "Not authorized" });
      }

      return res.json(task);
    } catch (error) {
      return res.status(500).json({
        message: "Error retrieving task",
        error: error.message,
      });
    }
  }

  // ================== Update Task ==================
  async modifyTask(req, res) {
    try {
      const taskId = req.params.id;
      const taskDoc = await Task.findById(taskId);

      if (!taskDoc) {
        return res.status(404).json({ message: "Task not found" });
      }

      if (req.user.role === "employee") {
        if (taskDoc.assignedTo.toString() !== req.user._id.toString()) {
          return res.status(403).json({ message: "Forbidden" });
        }
        taskDoc.status = req.body.status || taskDoc.status;
      } else if (req.user.role === "manager") {
        if (taskDoc.assignedBy.toString() !== req.user._id.toString()) {
          return res.status(403).json({ message: "Forbidden" });
        }
        Object.assign(taskDoc, req.body);
      } else {
        Object.assign(taskDoc, req.body);
      }

      await taskDoc.save();
      return res.json({ message: "Task updated successfully", task: taskDoc });
    } catch (error) {
      return res.status(500).json({
        message: "Error updating task",
        error: error.message,
      });
    }
  }

  // ================== Delete Task ==================
  async removeTask(req, res) {
    try {
      const taskId = req.params.id;
      const taskDoc = await Task.findById(taskId);

      if (!taskDoc) {
        return res.status(404).json({ message: "Task not found" });
      }

      if (
        req.user.role === "manager" &&
        taskDoc.assignedBy.toString() !== req.user._id.toString()
      ) {
        return res.status(403).json({ message: "Not allowed" });
      }

      if (req.user.role === "employee") {
        return res
          .status(403)
          .json({ message: "Employees are not allowed to delete tasks" });
      }

      await taskDoc.deleteOne();
      return res.json({ message: "Task deleted successfully" });
    } catch (error) {
      return res.status(500).json({
        message: "Error deleting task",
        error: error.message,
      });
    }
  }
}

module.exports = new TaskController();
