const jwt = require("../utils/jwt");
const formTemplateModel = require("../model/FormTemplate");
const { options } = require("../routes.config");

// Functions to handle form template
const getAllTemplate = async (req, res) => {
    try {
        await jwt.verifyToken(req);
        const templates = await formTemplateModel.findAllTemplate();
        if (!templates || templates.length === 0) {
            return res.status(200).json({ message: "No templates found!" });
        }
        return res.status(200).json({ message: "Templates fetched successfully", templates });
    } catch (error) {
        console.error("Error fetching templates:", error);
        return res.status(500).json({ error: "Internal server error" });
    }
}

const getTemplateById = async (req, res) => {
    try {
        await jwt.verifyToken(req);
        const templateId = req.params.templateId;
        if (!templateId) {
            return res.status(400).json({ error: "Template ID is required!" });
        }
        const template = await formTemplateModel.findByTemplateId(templateId);
        if (!template) {
            return res.status(404).json({ error: "Template not found!" });
        }
        return res.status(200).json({ message: "Template details fetched successfully", template });
    } catch (error) {
        console.error("Error fetching template by ID:", error);
        return res.status(500).json({ error: "Internal server error" });
    }
}

const getTemplateByPlatformId = async (req, res) => {
    try {
        await jwt.verifyToken(req);
        const platformId = req.params.platformId;
        if (!platformId) {
            return res.status(400).json({ error: "Platform ID is required!" });
        }
        // to find the template and template related based on the platform id 
        const template = await formTemplateModel.findTemplateByPlatformId(platformId);

        console.log("The template details related to the platform id are:", template);


        if (!template) {
            return res.status(404).json({ error: "Template not found!" });
        }
        return res.status(200).json({ message: "Template details fetched successfully", template });
    } catch (error) {
        console.error("Error fetching template by ID:", error);
        return res.status(500).json({ error: "Internal server error" });
    }
}


const createTemplate = async (req, res) => {    
    try {
        await jwt.verifyToken(req);
        const { name, description,platformId} = req.body;
        if (!name || !description || !platformId) {
            return res.status(400).json({ error: `Required fields like name, platformId or description are missing !` });
        }
        const template = await formTemplateModel.createTemplate(name, description, platformId );
        console.log(template, "This is template details")
        return res.status(201).json({ message: "Template created successfully", template : template });
    } catch (error) {
        console.error("Error creating template:", error);
        return res.status(500).json({ error: "Internal server error" });
    }
}

const updateTemplate = async (req, res) => {
    try {
        await jwt.verifyToken(req);
        const templateId = req.params.templateId;
        const data = req.body;

        if (!templateId) {
            return res.status(400).json({ error: "Template ID is required!" });
        }

        const updatedTemplate = await formTemplateModel.updateTemplate(templateId, data);
        if (!updatedTemplate) {
            return res.status(404).json({ error: "Template not found!" });
        }

        return res.status(200).json({ message: "Template updated successfully", template: updatedTemplate });
    } catch (error) {
        console.error("Error updating role:", error);
        return res.status(500).json({ error: "Internal server error" });
    }
}

const deleteTemplate = async(req, res) => {
     try {
        await jwt.verifyToken(req);
        const templateId = req.params.templateId;

        if (!templateId) {
            return res.status(400).json({ error: "Template ID is required!" });
        }

        await formTemplateModel.deleteTemplate(templateId);

        return res.status(200).json({ message: "Template deleted successfully",  });
    } catch (error) {
        console.error("Error updating role:", error);
        return res.status(500).json({ error: "Internal server error" });
    }
}


// Function to handle form fields for an particular form template

const getFieldsByTemplateId = async (req, res) => {
    try {
        await jwt.verifyToken(req);
        const templateId = req.params.templateId;
        const formFields = await formTemplateModel.findFieldByTemplateId(templateId);
        if (!formFields || formFields.length === 0) {
          return res.status(200).json({ message: "No Fields found!" });
        }
        return res.status(200).json({
          message: "Form fields fetched successfully",
          templateId: templateId,
          formFields: formFields.map((fields) => ({
            id: fields.id,
            name: fields.name,
            label: fields.label,
            type: fields.type,
            options: fields.options || {},
            isRequired: fields.isRequired,
            order : fields.order
          })),
        });
    } catch (error) {
        console.error("Error fetching form fields:", error);
        return res.status(500).json({ error: "Internal server error" });
    }
}

//optional function in case of near future///
const getFieldsById = async (req, res) => {
    try {
        await jwt.verifyToken(req);
        const formFieldId = req.params.roleId;
        if (!formFieldId) {
            return res.status(400).json({ error: "Form field ID is required!" });
        }
        const formField = await formTemplateModel.findByFieldId(formFieldId);
        if (!formField) {
            return res.status(404).json({ error: "Form field not found!" });
        }
        return res.status(200).json({ message: "Form field details fetched successfully", formField });
    } catch (error) {
        console.error("Error fetching form field by ID:", error);
        return res.status(500).json({ error: "Internal server error" });
    }
}

const createFormFields = async (req, res) => {
    try {
        await jwt.verifyToken(req);
        const { templateId } = req.params;        
        const { name, label, type, isRequired} = req.body;
        console.log('The Request body are:',templateId,name, label, type, isRequired  )
        if (!name || !templateId || !label || !type || isRequired === undefined) {
            return res.status(400).json({ error: `Required fields like name, label, type, templateId and isRequired are missing !` });
        }
        const FormField = await formTemplateModel.createFormField(name, templateId, label, type, isRequired );
        return res.status(201).json({ message: "Form field created successfully", FormField });
    } catch (error) {
        console.error("Error creating template:", error);
        return res.status(500).json({ error: "Internal server error" }); 
    }
}

const updateFormField = async (req, res) => {
    try {
        await jwt.verifyToken(req);
        const { formFieldId} = req.params;
        const data = req.body;

        if ( !formFieldId) {
            return res.status(400).json({ error: "Form field ID is required!" });
        }

        const updatedField = await formTemplateModel.updateFormField(formFieldId, data);
        if (!updatedField) {
            return res.status(404).json({ error: "Form field not found!" });
        }

        return res.status(200).json({ message: "Form field updated successfully", field: updatedField });
    } catch (error) {
        console.error("Error updating role:", error);
        return res.status(500).json({ error: "Internal server error" });
    }
}



module.exports = {
    getAllTemplate,
    getTemplateById,
    getTemplateByPlatformId,
    createTemplate,
    updateTemplate,
    deleteTemplate, 
    getFieldsById,
    getFieldsByTemplateId,
    createFormFields,
    updateFormField
};

