const jwt  = require('../utils/jwt');
const permissionModel = require('../model/permissions');


// Function to fetch all permissions
const getAllPermissions = async (req, res) => {
  try {
    await jwt.verifyToken(req);
    const permissions = await permissionModel.findAll();

    if (!permissions || permissions.length === 0) {
        return res.status(200).json({ message: 'No permissions found' });
    }
    res.status(200).json({ message: 'Permissions fetched successfully', permissions });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching permissions', error });
  }
}

// Function to fetch a permission by ID
const getPermissionById = async (req, res) => {
  try {
    const { permissionId } = req.params;
    if(!permissionId) {
        return res.status(400).json({ message: 'Permission ID is required' });
    }
    const permission = await permissionModel.findById(permissionId);
    if (!permission) {
      return res.status(404).json({ error: 'Permission not found' });
    }
    res.status(200).json({message: 'Permission fetched successfully', permission });
    }
    catch (error) {
    res.status(500).json({ message: 'Error fetching permission', error });
    }
}


// Function to create a new permission
const createPermission = async (req, res) => {
    try{
        await jwt.verifyToken(req);
        const { name, description } = req.body;
        if (!name) {
            return res.status(400).json({ message: 'Permission name is required !' });
        }
        const permission = await permissionModel.create(name, description);
        res.status(201).json({ message: 'Permission created successfully', permission });
    }
    catch (e){
        console.error(e);
        res.status(500).json({ message: 'Error creating permission', error: e });
    }
}


// Function to update a permission
const updatePermission = async (req, res) => {
    try {
        await jwt.verifyToken(req);
        const { permissionId } = req.params;
        if (!permissionId) {
            return res.status(400).json({ message: 'Permission ID is required' });
        }
        const data = req.body;
        if (!data) {
            return res.status(400).json({ message: 'Request body cannot be empty!' });
        }
        const permission = await permissionModel.update(data, permissionId);
        res.status(200).json({ message: 'Permission updated successfully', permission });
    } catch (error) {
        res.status(500).json({ message: 'Error updating permission', error });
    }
}

// Function to activate and deactivate a permission aka "SOFT DELETE"
const softDeletePermission = async (req, res) => {
    try {
        await jwt.verifyToken(req);
        const { permissionId } = req.params;
        if (!permissionId) {
            return res.status(400).json({ message: 'Permission ID is required' });
        }
        const permission = await permissionModel.softDelete(permissionId);
        res.status(200).json({ message: 'Permission deleted successfully', permission });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting permission', error });
    }
}


module.exports = {
    getAllPermissions,
    getPermissionById,
    createPermission,
    updatePermission,
    softDeletePermission
    };