const express= require('express')
const router = express.Router()

const formTemplateController = require('../controller/formTemplate.controller')

router.get('/', formTemplateController.getAllTemplate);

router.get('/:templateId', formTemplateController.getTemplateById);

router.get('/platform/:platformId', formTemplateController.getTemplateByPlatformId);

router.post('/', formTemplateController.createTemplate);

router.patch('/:templateId', formTemplateController.updateTemplate);

router.delete('/:templateId', formTemplateController.deleteTemplate);





router.get('/:templateId/form-fields', formTemplateController.getFieldsByTemplateId);

router.post('/:templateId/form-fields', formTemplateController.createFormFields);

router.patch('/:templateId/form-field/:formFieldId', formTemplateController.updateFormField);

module.exports = router;
