const express= require('express')
const router = express.Router()

const userController = require('../controller/user.controller')

// Get user profile
router.get('/:userId', userController.getUserById)

//Get users by club
router.get('/club/:clubId', userController.getUserByClub)

// Update user profile
router.put('/:userId', userController.updateUser)

// Deactivate & Activate the user
router.put('/deactivate/:userId', userController.deactivateUser)



// User profile settings
router.get('/settings/:userId', userController.getUserSettings)

router.patch('/settings/:userId', userController.updateUserSettings)


module.exports = router;
