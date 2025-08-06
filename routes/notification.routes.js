const express= require('express')
const router = express.Router()

const notificationController = require('../controller/notification.controller')


// To get the notifications for the user
router.get('/', notificationController.getNotificationsByUserId);

module.exports = router;