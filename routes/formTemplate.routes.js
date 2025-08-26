const express= require('express')
const router = express.Router()

const formTemplateController = require('../controller/formTemplate.controller')

router.get('/', formTemplateController.getAllTemplate);

router.get('/:templateId', formTemplateController.getTemplateById);

router.post('/', formTemplateController.createTemplate);

router.patch('/:templateId', formTemplateController.updateTemplate);

module.exports = router;
