const express= require('express')
const router = express.Router()

const permissionController = require('../controller/permission.controller')

router.get('/', permissionController.getAllPermissions)

router.get('/:permissionId', permissionController.getPermissionById)

router.post('/', permissionController.createPermission)

router.patch('/:permissionId', permissionController.updatePermission)
 
router.patch('/:permissionId/delete', permissionController.softDeletePermission)

module.exports = router;