const express= require('express')
const router = express.Router()
const clubController = require('../controller/club.controller')

// Get all clubs
router.get('/', clubController.getAllClubs)

// Get club by ID
router.get('/:clubId', clubController.getClubById)

// Create a new club
router.post('/', clubController.createClub)

// Update club by ID
router.patch('/:clubId', clubController.updateClub)

// Deactivate & Activate the club
router.patch('/change-status/:clubId', clubController.changeClubStatus)

module.exports = router;