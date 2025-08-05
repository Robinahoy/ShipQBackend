const { prisma } = require("../config/prisma.config");
const now = new Date();

const findAll = async () => {
  const platforms = await prisma.platform.findMany();
  return platforms;
}


const findById = async (id) => {
  const platform = await prisma.platform.findUnique({
    where: {
      id: parseInt(id),
    },
  });
  return platform;
}   

const create = async (name) => {
  const platform = await prisma.platform.create({
    data: {
      name,
      createdAt: now,
      updatedAt: now,
    },
  });
  return platform;
}


const update = async (data, id) => {
  const platform = await prisma.platform.update({
    where: { id: parseInt(id) },
    data: {
      ...data,
      updatedAt: now,
    },
  });
  return platform;
}   

module.exports = {
  findAll,
  findById,
  create, 
  update
}