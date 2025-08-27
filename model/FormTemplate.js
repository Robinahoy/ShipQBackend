const { prisma } = require("../config/prisma.config");
const now = new Date();

const findAllTemplate = async () => {
  const template = await prisma.formTemplate.findMany();
  return template;
}


const findByTemplateId = async (id) => {
  const template = await prisma.formTemplate.findUnique({
    where: {
      id: parseInt(id),
    },
  });
  return template;
}   

const findTemplateByPlatformId = async (id) => {
  const template = await prisma.formTemplate.findUnique({
    where: {
      platformId: parseInt(id),
    },
    select: {
      id : true,
      name : true,
      description : true,
      platformId : true,
      fields: {
        select: {
          id : true,
        name: true,
        label : true,
        type : true,
        order : true,
        options : true,
        isRequired : true 
        }
      }
    }
  });

  return template;
}  

const createTemplate = async (name, description, platformId) => {
  const template = await prisma.formTemplate.create({
    data: {
      name,
      description,
      platformId : parseInt(platformId)
    },
  });
  console.log("The template details are:", template)
  return template;
}


const updateTemplate = async (data, id) => {
  const platform = await prisma.formTemplate.update({
    where: { id: parseInt(id) },
    data
  });
  return platform;
}   


const deleteTemplate = async(id) => {
  const template = await prisma.formTemplate.delete({
    where : {
      id : parseInt(id)
    },
  })
}

// Form fields model

const findFieldByTemplateId= async (templateId) => {
  const formFields = await prisma.formField.findMany({
    where : {
        templateId : parseInt(templateId)
    },
      orderBy: { order: 'asc' },

  });
  return formFields;
}


const findByFieldId = async (id) => {
  const formField = await prisma.formField.findUnique({
    where: {
      id: parseInt(id),
    },
  });
  return formField;
}   

const createFormField = async (name, templateId, label, type, isRequired) => {
  const formField = await prisma.formField.create({
    data: {
      name,
      templateId : parseInt(templateId),
      label,
      type,
      isRequired
    },
  });
  return formField;
}


const updateFormField = async (id,data) => {
  const platform = await prisma.formField.update({
    where: { id: parseInt(id) },
    data
  });
  return platform;
}  

module.exports = {
  findAllTemplate,
  findByTemplateId,
  findTemplateByPlatformId,
  createTemplate, 
  updateTemplate,
  deleteTemplate,
  findFieldByTemplateId,
  findByFieldId,
  createFormField,
  updateFormField
}