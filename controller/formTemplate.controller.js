const jwt = require("../utils/jwt");
const formTemplateModel = require("../model/FormTemplate");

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
        const templateId = req.params.roleId;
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

const createTemplate = async (req, res) => {    
    try {
        await jwt.verifyToken(req);
        const { name, description,platformId} = req.body;
        if (!name || !description || platformId) {
            return res.status(400).json({ error: `Required fields like name, platformId or description are missing !` });
        }
        const template = formTemplateModel.createTemplate(name, description, platformId );
        return res.status(201).json({ message: "Template created successfully", template });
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

        return res.status(200).json({ message: "Template updated successfully", role: updatedTemplate });
    } catch (error) {
        console.error("Error updating role:", error);
        return res.status(500).json({ error: "Internal server error" });
    }
}



// Function to handle form fields for an particular form template

const getFieldsByTemplateId = async (req, res) => {
    try {
        await jwt.verifyToken(req);
        const formFields = await formTemplateModel.findFieldByTemplateId();
        if (!formFields || formFields.length === 0) {
            return res.status(200).json({ message: "No Fields found!" });
        }
        return res.status(200).json({ message: "Form fields fetched successfully", formFields });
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
        const { name, templateId, label, type, isRequired} = req.body;
        if (!name || !templateId || !label || !type || !isRequired) {
            return res.status(400).json({ error: `Required fields like name, label, type, templateId and isRequired are missing !` });
        }
        const FormField = formTemplateModel.createFormField(name, templateId, label, type, isRequired );
        return res.status(201).json({ message: "Form field created successfully", FormField });
    } catch (error) {
        console.error("Error creating template:", error);
        return res.status(500).json({ error: "Internal server error" });
    }
}

const updateFormField = async (req, res) => {
    try {
        await jwt.verifyToken(req);
        const templateId = req.params.templateId;
        const data = req.body;

        if (!templateId) {
            return res.status(400).json({ error: "Template ID is required!" });
        }

        const updatedTemplate = await formTemplateModel.updateFormField(templateId, data);
        if (!updatedTemplate) {
            return res.status(404).json({ error: "Template not found!" });
        }

        return res.status(200).json({ message: "Template updated successfully", role: updatedTemplate });
    } catch (error) {
        console.error("Error updating role:", error);
        return res.status(500).json({ error: "Internal server error" });
    }
}



module.exports = {
    getAllTemplate,
    getTemplateById,
    createTemplate,
    updateTemplate,
    getFieldsById,
    getFieldsByTemplateId,
    createFormFields,
    updateFormField
};

