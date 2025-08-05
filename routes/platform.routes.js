const express= require('express')
const router = express.Router()

const platfromController = require('../controller/platform.controller')

router.get('/', platfromController.getAllPlatforms);

router.get('/:platformId', platfromController.getPlatformById);

router.post('/', platfromController.createPlatform);

router.patch('/:platformId', platfromController.updatePlatform);

module.exports = router;
