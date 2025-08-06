const express = require('express');
const router = express.Router();

//Import the role controller
const roleController = require('../controller/role.controller');

// Define the routes for role management

router.get('/', roleController.getAllRoles); // Get all roles

router.get('/:roleId', roleController.getRoleById); // Get a specific role by ID

router.post('/', roleController.createRole); // Create a new role

router.patch('/:roleId', roleController.updateRole); // Update an existing role

router.patch('/:roleId/status', roleController.deleteRole); // Delete a role by ID


module.exports = router;
