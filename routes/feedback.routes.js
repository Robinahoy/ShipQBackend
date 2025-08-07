const express = require('express');
const router = express.Router();

const feedbackController = require('../controller/feedback.controller')

router.get('/', feedbackController.getFeedbackById);

router.get('/:feedbackId', feedbackController.getFeedbackById);

router.post('/', feedbackController.createFeedback);

router.patch('/:feedbackId/delete', feedbackController.softDeleteFeedback);

module.exports = router;