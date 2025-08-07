const { prisma } = require("../config/prisma.config");
const now = new Date();

const findAll = async () => {
  const feedback = await prisma.feedback.findMany();
  return feedback;
};

const findById = async (id) => {
  const feedback = await prisma.feedback.findUnique({
    where: {
      id: parseInt(id),
    },
  });
  return feedback;
};

const create = async (userId, clubId, message, type) => {
  const feedback = await prisma.feedback.create({
    data: {
      userId: parseInt(userId),
      clubId: parseInt(clubId),
      message,
      type,
      createdAt: now,
    },
  });
  return feedback;
};

const softDelete = async (id) => {
  const feedback = await prisma.feedback.update({
    where: { id: parseInt(id) },
    data: {
      is_active: false,
      updatedAt: now,
    },
  });
  return feedback;
};

module.exports = {
  findAll,
  findById,
  create,
  softDelete,
};
