const jwt = require("../utils/jwt");
const rolesModel = require("../model/roles");

// function to get all roles
const getAllRoles = async (req, res) => {
    try {
        await jwt.verifyToken(req);
        const roles = await rolesModel.findAll();
        if (!roles || roles.length === 0) {
            return res.status(200).json({ message: "No roles found!" });
        }
        return res.status(200).json({ message: "Roles fetched successfully", roles });
    } catch (error) {
        console.error("Error fetching roles:", error);
        return res.status(500).json({ error: "Internal server error" });
    }
}

// Function to get role by ID
const getRoleById = async (req, res) => {
    try {
        await jwt.verifyToken(req);
        const roleId = req.params.roleId;
        if (!roleId) {
            return res.status(400).json({ error: "Role ID is required!" });
        }
        const role = await rolesModel.findById(roleId);
        if (!role) {
            return res.status(404).json({ error: "Role not found!" });
        }
        return res.status(200).json({ message: "Role details fetched successfully", role });
    } catch (error) {
        console.error("Error fetching role by ID:", error);
        return res.status(500).json({ error: "Internal server error" });
    }
}


// Function to create a new role
const createRole = async (req, res) => {    
    try {
        await jwt.verifyToken(req);
        const { name } = req.body;
        if (!name ) {
            return res.status(400).json({ error: "Role name is required!" });
        }
        const newRole = await rolesModel.create(name);
        return res.status(201).json({ message: "Role created successfully", role: {
            id: newRole.id,
            name: newRole.name,
            is_active: newRole.is_active
        } });
    } catch (error) {
        console.error("Error creating role:", error);
        return res.status(500).json({ error: "Internal server error" });
    }
}

const updateRole = async (req, res) => {
    try {
        await jwt.verifyToken(req);
        const roleId = req.params.roleId;
        const data = req.body;

        if (!roleId) {
            return res.status(400).json({ error: "Role ID is required!" });
        }

        const updatedRole = await rolesModel.update(roleId, data);
        if (!updatedRole) {
            return res.status(404).json({ error: "Role not found!" });
        }

        return res.status(200).json({ message: "Role updated successfully", role: updatedRole });
    } catch (error) {
        console.error("Error updating role:", error);
        return res.status(500).json({ error: "Internal server error" });
    }
}


const deleteRole = async (req, res) => {
    try {
        await jwt.verifyToken(req);
        const roleId = req.params.roleId;
        const {status} = req.body;

        if (!roleId) {
            return res.status(400).json({ error: "Role ID is required!" });
        }

        const deletedRole = await rolesModel.deleteById(roleId, status);
        if (!deletedRole) {
            return res.status(404).json({ error: "Role not found!" });
        }

        return res.status(200).json({ message: "Role deleted successfully", role: deletedRole });
    } catch (error) {
        console.error("Error deleting role:", error);
        return res.status(500).json({ error: "Internal server error" });
    }
}   


module.exports = {
    getAllRoles,    
    getRoleById,
    createRole,
    updateRole,
    deleteRole
};

