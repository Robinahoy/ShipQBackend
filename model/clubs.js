const { prisma } = require("../config/prisma.config");
const now = new Date();

const findAll = async () => {
  const clubs = await prisma.club.findMany();
  return clubs;
};

const findById = async (id) => {
  const club = await prisma.club.findUnique({
    where: {
      id: parseInt(id),
    },
  });
  return club;
};

const create = async (name) => {
  const club = await prisma.club.create({                               
    data: {
      name,
      createdAt: now,
      updatedAt: now,
    },
  });
  return club;
};

const update = async (data, id) => {
  const club = await prisma.club.update({
    where: { id: parseInt(id) },
    data: {
      ...data,
      updatedAt: now,
    },
  });
  return club;
};

// Update the club active and inactive status from this function
const udpateClubStatus = async (id, status) => {
  const club = await prisma.club.update({
    where: { id: parseInt(id) },
    data: {
      is_active: status,
      updatedAt: now,
    },  
  });
  return club;
};

module.exports = {
  findAll,
  findById,
  create,
  update,
  udpateClubStatus
};
