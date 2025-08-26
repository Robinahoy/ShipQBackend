const { prisma } = require("../config/prisma.config");
const now = new Date();

const findAll = async () => {
  const channels = await prisma.channel.findMany();
  return channels;
};

const findById = async (id) => {
  const channel = await prisma.channel.findUnique({
    where: {
      id: parseInt(id),
    },
  });
  return channel;
};

const findByClubId = async (clubId) => {  
  const channel = await prisma.channel.findMany({
    where: {
      clubId : parseInt(clubId)
    },
    include : {
      platform :{
        select: {
          name : true,
          }
      },
      club : {
        select : {
          name : true
        }
      }
    }
  })
  return channel;
}

const create = async (userId, clubId, message, type) => {
  const channel = await prisma.channel.create({
    data: {
      userId: parseInt(userId),
      clubId: parseInt(clubId),
      message,
      type,
      createdAt: now,
    },
  });
  return channel;
};

const softDelete = async (id) => {
  const channel = await prisma.channel.update({
    where: { id: parseInt(id) },
    data: {
      is_active: false,
      updatedAt: now,
    },
  });
  return channel;
};

module.exports = {
  findAll,
  findById,
  findByClubId,
  create,
  softDelete,
};
