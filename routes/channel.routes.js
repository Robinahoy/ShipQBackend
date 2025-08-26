const express= require('express')
const router = express.Router()
const channelController = require('../controller/channel.controller')

// Get all channel
router.get('/', channelController.getAllChannel)

// Get channel by ID
router.get('/:channelId', channelController.getChannelById)


router.get('/club/:clubId', channelController.getChannelByClub)


// Create a new channel
router.post('/', channelController.createChannel)

// Update channel by ID
// router.patch('/:channelId', channelController.)

// Deactivate & Activate the club
router.patch('/change-status/:channelId', channelController.disableChannel)



module.exports = router;