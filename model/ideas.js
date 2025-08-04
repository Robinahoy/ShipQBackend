const { prisma } = require("../config/prisma.config");
const now = new Date();

const findByUserId = async (createdBy) => {
  const ideas = await prisma.idea.findMany({
    where: {
      createdBy: parseInt(createdBy),
    },
  });
  return ideas;
};

const findByClubId = async (clubId) => {
  const ideas = await prisma.idea.findMany({
    where: {
      clubId: parseInt(clubId),
    },
  });
  return ideas;
};

const findById = async (id) => {
  const idea = await prisma.idea.findUnique({
    where: {
      id: parseInt(id),
    },
  });
  return idea;
};

const create = async (
  title,
  description,
  createdBy,
  clubId,
  createdAt,
  updatedAt
) => {
  const idea = await prisma.idea.create({
    data: {
      title,
      description: description || "",
      createdBy,
      clubId: parseInt(clubId),
      createdAt: now,
      updatedAt: now,
    },
  });
  return idea;
};

const update = async (data, id) => {
  const idea = await prisma.idea.update({
    where: { id: parseInt(id) },
    data: {
      ...data,
      updatedAt: now,
    },
  });
  return idea;
};

const deleteById = async (id) => {
  const idea = await prisma.idea.update({
    where: { id: parseInt(id) },
    data: {
      is_active: false,
      updatedAt: now,
    },
  });
  return idea;
};

module.exports = {
  findByUserId,
  findByClubId,
  findById,
  create,
  update,
  deleteById
};
