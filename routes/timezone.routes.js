const express= require('express')
const router = express.Router()

const timezoneController = require('../controller/timezone.controller')

router.get('/', timezoneController.getAllTimezones);

router.get('/:timezoneId', timezoneController.getTimezoneById);

router.post('/', timezoneController.createTimezone);


module.exports = router;