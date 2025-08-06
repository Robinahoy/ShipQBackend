const express= require('express')
const router = express.Router()

const ideasController = require('../controller/idea.controller')

router.get('/club/:clubId', ideasController.getIdeasByClub)

router.get('/:ideaId', ideasController.getIdeasById)

router.get('/user/:userId', ideasController.getIdeasByUserId)

router.post('/', ideasController.createIdea)

router.patch('/:ideaId', ideasController.udpateIdea)

router.patch('/:ideaId/delete', ideasController.deleteIdea)


module.exports = router;