const User = require("../model/userModel");

class UserController {
  // ================== Fetch Users ==================
  async fetchUsers(req, res) {
    try {
      const filter = {};

      // Admins cannot see superadmins
      if (req.user.role === "admin") {
        filter.role = { $ne: "superadmin" };
      }

      const userList = await User.find(filter).select("-password -refreshToken");
      return res.status(200).json(userList);
    } catch (error) {
      return res.status(500).json({
        message: "Unable to retrieve users",
        error: error.message,
      });
    }
  }

  // ================== Update Role ==================
  async updateUserRole(req, res) {
    try {
      const userId = req.params.id;
      const newRole = req.body.role;

      const validRoles = ["superadmin", "admin", "manager", "employee"];
      if (!validRoles.includes(newRole)) {
        return res.status(400).json({ message: "Invalid role provided" });
      }

      const targetUser = await User.findById(userId);
      if (!targetUser) {
        return res.status(404).json({ message: "User not found" });
      }

      targetUser.role = newRole;
      await targetUser.save();

      return res.json({
        message: "User role successfully updated",
        user: targetUser,
      });
    } catch (error) {
      return res.status(500).json({
        message: "Server error occurred",
        error: error.message,
      });
    }
  }

  // ================== Change Active/Inactive Status ==================
  async toggleStatus(req, res) {
    try {
      const userId = req.params.id;
      const { isActive } = req.body;

      const foundUser = await User.findById(userId);
      if (!foundUser) {
        return res.status(404).json({ message: "User not found" });
      }

      foundUser.isActive = Boolean(isActive);
      await foundUser.save();

      return res.json({
        message: `User has been ${isActive ? "activated" : "deactivated"} successfully`,
        user: foundUser,
      });
    } catch (error) {
      return res.status(500).json({
        message: "Error updating user status",
        error: error.message,
      });
    }
  }

  // ================== Assign Employee to a Manager ==================
  async mapEmployeeToManager(req, res) {
    try {
      const { employeeId, managerId } = req.body;

      const empUser = await User.findById(employeeId);
      const mgrUser = await User.findById(managerId);

      if (!empUser || !mgrUser) {
        return res.status(404).json({ message: "Employee or Manager not found" });
      }

      if (empUser.role !== "employee") {
        return res
          .status(400)
          .json({ message: "Selected user is not an employee" });
      }

      if (mgrUser.role !== "manager") {
        return res
          .status(400)
          .json({ message: "Selected user is not a manager" });
      }

      empUser.manager = mgrUser._id;
      await empUser.save();

      return res.json({
        message: "Employee successfully linked to manager",
        employee: empUser,
      });
    } catch (error) {
      return res.status(500).json({
        message: "Error assigning employee to manager",
        error: error.message,
      });
    }
  }
}

module.exports = new UserController();
