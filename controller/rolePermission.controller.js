const jwt = require("../utils/jwt");
const rolePermissionModel = require("../model/rolePermissions");

// Function to get all the role permissions
const getAllRolePermissions = async (req, res) => {
  try {
    await jwt.verifyToken(req);
    const permissions = await rolePermissionModel.findAll();
    if (!permissions || permissions.length === 0) {
      return res.status(200).json({ message: "No permissions found" });
    }
    console.log("The role permissions are:", permissions);
    res.status(200).json({
      message: "Permissions fetched successfully",
      permissions: permissions.map((permission) => ({
        id: permission.id,
        roleId: permission.roleId,
        role: permission.role?.name,
        permissionId: permission.permissionId,
        permission: permission.permission?.name,
        is_active: permission.is_active,
      })),
    });
  } catch (error) {
    console.error("Error fetching permissions:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// Function to get role permissions by ID
const getRolePermissionById = async (req, res) => {
  try {
    const { permissionId } = req.params;
    if (!permissionId) {
      return res.status(400).json({ message: "Permission ID is required" });
    }
    const permission = await rolePermissionModel.findById(permissionId);
    if (!permission) {
      return res.status(404).json({ error: "Permission not found" });
    }
    res.status(200).json({
      message: "Permission fetched successfully",
      permission: {
        id: permission.id,
        roleId: permission.roleId,
        role: permission.role?.name,
        permissionId: permission.permissionId,
        permission: permission.permission?.name,
        is_active: permission.is_active,
      },
    });
  } catch (error) {
    console.error("Error fetching permission:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// Function to create an role permission
const createRolePermission = async (req, res) => {
  try {
    const { roleId, permissionId } = req.body;
    console.log("The role Id and the permission Id are:", roleId, permissionId);
    if (!roleId || !permissionId) {
      return res
        .status(400)
        .json({ message: "Role and Permission IDs are required" });
    }
    const newPermission = await rolePermissionModel.create(
      roleId,
      permissionId
    );
    res.status(201).json({
      message: "Permission created successfully",
      permission: newPermission,
    });
  } catch (error) {
    console.error("Error creating permission:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// Function to update an role permission
const updateRolePermission = async (req, res) => {
  try {
    const { permissionId } = req.params;
    const data = req.body;
    if (!permissionId) {
      return res.status(400).json({ error: "Permission ID is required" });
    }
    if (!data) {
      return res.status(400).json({ error: "Request body cannot be empty!" });
    }
    const updatedPermission = await rolePermissionModel.update(
      permissionId,
      data
    );
    if (!updatedPermission) {
      return res.status(404).json({ error: "Permission not found" });
    }
    res.status(200).json({
      message: "Role permission updated successfully !",
      permission: updatedPermission,
    });
  } catch (error) {
    console.error("Error updating permission:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// Function to soft delete an role permission
const softDeleteRolePermission = async (req, res) => {
  try {
    const { permissionId } = req.params;
    if (!permissionId) {
      return res.status(400).json({ error: "Permission ID is requried !" });
    }
    const deletedPermission =
      await rolePermissionModel.softDeleteRolePermission(permissionId);
    if (!deletedPermission) {
      return res.status(404).json({ error: "Permission not found" });
    }
    res.status(200).json({ message: "Role permission deleted successfully !" });
  } catch (error) {
    console.error("Error deleting permission:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

module.exports = {
  getAllRolePermissions,
  getRolePermissionById,
  createRolePermission,
  updateRolePermission,
  softDeleteRolePermission,
};
