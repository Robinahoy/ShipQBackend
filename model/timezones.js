const { prisma } = require("../config/prisma.config");
const now = new Date();

const findAll = async () => {
  const timezones  = await prisma.timeZone.findMany();
  return timezones;
}   

const findById = async (id) => {
  const timezone = await prisma.timeZone.findUnique({
    where: {
      id: parseInt(id),
    },
  });
  return timezone;
}   

const create = async (name, offset) => {
    const timezone = await prisma.timeZone.create({
        data: {
        name,
        offset,
        createdAt: now,
        updatedAt: now,
        },
    });
    return timezone;
    }

module.exports = {
  findAll, 
  findById,
  create
};