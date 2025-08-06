const { prisma } = require("../config/prisma.config");
const now = new Date();

const findAll = async () => {
  const permissions = await prisma.permission.findMany();
  return permissions;
};

const findById = async (permissionId) => {
  const permission = await prisma.permission.findUnique({
    where: { id: parseInt(permissionId) },
  });

  return permission;
};

const create = async (name, description) => {
  const permission = await prisma.permission.create({
    data: {
      name,
      description
    },
  });
    return permission;
};

const update = async (permissionId, data) => {
  const permission = await prisma.permission.update({
    where: { id: permissionId },
    data,
  });
  return permission;
};

const softDelete = async (permissionId) => {
  return await prisma.permission.update({
    where: { id: permissionId },
    data: {
      is_active: true,
    },
  });
};


module.exports = {
    findAll,
    findById,
    create,
    update,
    softDelete,
    };