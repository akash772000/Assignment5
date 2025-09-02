const User = require("../model/userModel");
const Task = require("../model/taskModel");

class TaskController {
  // ================== Create Task ==================
  async create(req, res) {
    try {
      const { title, description, priority, assignedTo, dueDate } = req.body;

      // Verify target user
      const targetUser = await User.findById(assignedTo);
      if (!targetUser) {
        return res.status(404).json({ message: "Target employee not found" });
      }

      if (targetUser.role !== "employee") {
        return res
          .status(400)
          .json({ message: "Tasks can only be assigned to employees" });
      }

      // Role-based restrictions
      if (req.user.role === "admin") {
        return res
          .status(403)
          .json({ message: "Admins cannot assign tasks" });
      }

      if (req.user.role === "manager") {
        if (
          !targetUser.manager ||
          targetUser.manager.toString() !== req.user._id.toString()
        ) {
          return res
            .status(403)
            .json({ message: "You can only assign tasks to your own employees" });
        }
      }

      // Create task
      const task = await Task.create({
        title,
        description,
        priority,
        assignedBy: req.user._id,
        assignedTo,
        dueDate,
      });

      return res.status(201).json({
        message: "Task created successfully",
        task,
      });
    } catch (error) {
      return res.status(500).json({
        message: "Error creating task",
        error: error.message,
      });
    }
  }

  // ================== Get All Tasks ==================
  async getAll(req, res) {
    try {
      const filter = {};

      if (req.user.role === "manager") {
        filter.assignedBy = req.user._id;
      } else if (req.user.role === "employee") {
        filter.assignedTo = req.user._id;
      }

      const tasks = await Task.find(filter)
        .populate("assignedBy", "name email role")
        .populate("assignedTo", "name email role");

      return res.json(tasks);
    } catch (error) {
      return res.status(500).json({
        message: "Failed to fetch tasks",
        error: error.message,
      });
    }
  }

  // ================== Get Task by ID ==================
  async getById(req, res) {
    try {
      const task = await Task.findById(req.params.id)
        .populate("assignedBy", "name email role")
        .populate("assignedTo", "name email role");

      if (!task) {
        return res.status(404).json({ message: "Task not found" });
      }

      // Role restrictions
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
  async update(req, res) {
    try {
      const task = await Task.findById(req.params.id);

      if (!task) {
        return res.status(404).json({ message: "Task not found" });
      }

      if (req.user.role === "employee") {
        if (task.assignedTo.toString() !== req.user._id.toString()) {
          return res.status(403).json({ message: "Forbidden" });
        }
        task.status = req.body.status || task.status;
      } else if (req.user.role === "manager") {
        if (task.assignedBy.toString() !== req.user._id.toString()) {
          return res.status(403).json({ message: "Forbidden" });
        }
        Object.assign(task, req.body);
      } else {
        Object.assign(task, req.body);
      }

      await task.save();
      return res.json({ message: "Task updated successfully", task });
    } catch (error) {
      return res.status(500).json({
        message: "Error updating task",
        error: error.message,
      });
    }
  }

  // ================== Delete Task ==================
  async delete(req, res) {
    try {
      const task = await Task.findById(req.params.id);

      if (!task) {
        return res.status(404).json({ message: "Task not found" });
      }

      if (
        req.user.role === "manager" &&
        task.assignedBy.toString() !== req.user._id.toString()
      ) {
        return res.status(403).json({ message: "Not allowed" });
      }

      if (req.user.role === "employee") {
        return res
          .status(403)
          .json({ message: "Employees cannot delete tasks" });
      }

      await task.deleteOne();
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
