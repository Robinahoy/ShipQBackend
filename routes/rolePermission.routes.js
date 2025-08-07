const express= require('express')
const router = express.Router()

const rolePermissionController = require('../controller/rolePermission.controller')

router.get('/', rolePermissionController.getAllRolePermissions)

router.get('/:permissionId', rolePermissionController.getRolePermissionById)

router.post('/', rolePermissionController.createRolePermission)

router.patch('/:permissionId', rolePermissionController.updateRolePermission)
 
router.patch('/:permissionId/delete', rolePermissionController.softDeleteRolePermission)

module.exports = router;