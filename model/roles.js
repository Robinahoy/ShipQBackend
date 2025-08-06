const { prisma } = require("../config/prisma.config");
const now = new Date();

// Find role by ID
const findById = async (id) => {
  const role = await prisma.role.findUnique({
    where: {
      id: parseInt(id),
    },
  });
  return role;
}

// Find all roles
const  findAll = async () => {
  const roles = await prisma.role.findMany();
  return roles;
}   

const create = async (name) => {
  const role = await prisma.role.create({
    data: {
      name,
      is_active: true
    },
  });
  return role;
}

const update = async (data, id) => {
  const role = await prisma.role.update({
    where: { id: parseInt(id) },
    data: {
      ...data
    },
  });
  return role;
}


const deleteById = async (id) => {
  const role = await prisma.role.update({
    where: { id: parseInt(id) },
    data: {
      is_active: false,
    },
  });
  return role;
}


module.exports = {
  findById,
  findAll,
  create,
  update,
  deleteById,
}