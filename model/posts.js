const { prisma } = require("../config/prisma.config");
const now = new Date();

const findAll = async () => {
  const platforms = await prisma.platform.findMany();
  return platforms;
}

const findByClub = async (clubId) => {
  const post = await prisma.post.findMany({
    where: {
      clubId: parseInt(clubId),
    },
  });
  return post;
} 

const findByUser = async (userId) => {
  const posts = await prisma.post.findUnique({
    where: {
      createdBy: parseInt(userId),
    },
  });
  return posts;
} 


const findById = async (id) => {
  const post = await prisma.posts.findUnique({
    where: {
      id: parseInt(id),
    },
  });
  return post;
}   

const create = async (name) => {
  const post = await prisma.post.create({
    data: {
      name,
      createdAt: now,
      updatedAt: now,
    },
  });
  return post;
}


const update = async (data, id) => {
  const post = await prisma.post.update({
    where: { id: parseInt(id) },
    data: {
      ...data,
      updatedAt: now,
    },
  });
  return post;
}   

module.exports = {
  findAll,
  findById,
  findByClub,
  findByUser,
  create, 
  update
}