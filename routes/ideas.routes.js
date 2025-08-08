const express= require('express')
const router = express.Router()
const { authMiddleware, authorizePermission } = require('../middleware/authMiddleware');

const ideasController = require('../controller/idea.controller')

// configured authorization routes here !!
router.get('/club/:clubId', authMiddleware, authorizePermission('poster_create'), ideasController.getIdeasByClub)

router.get('/:ideaId', ideasController.getIdeasById)

router.get('/user/:userId', ideasController.getIdeasByUserId)

router.post('/', ideasController.createIdea)

router.patch('/:ideaId', ideasController.udpateIdea)

router.patch('/:ideaId/delete', ideasController.deleteIdea)


module.exports = router;