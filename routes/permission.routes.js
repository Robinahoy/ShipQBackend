const express= require('express')
const router = express.Router()

const premissionController = require('../controller/permission.controller')

router.get('/', premissionController.getAllPermissions)

router.get('/:permissionId', premissionController.getPermissionById)

router.post('/', premissionController.createPermission)

router.patch('/:permissionId', premissionController.updatePermission)
 
router.patch('/:permissionId/delete', premissionController.softDeletePermission)

module.exports = router;