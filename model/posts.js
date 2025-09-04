const { templateLiteral } = require("zod");
const { prisma } = require("../config/prisma.config");
const now = new Date();

const findAll = async () => {
  const platforms = await prisma.platform.findMany();
  return platforms;
}

const findByClub = async (clubId) => {
const posts = await prisma.post.findMany({
    where: { clubId: parseInt(clubId) },
    include: {
      User: { select: { name: true } },
      postChannels: {
        where: { is_active: true },
        include: {
          channel: { select: { platform: { select: { name: true } } } },
          youtube: true,
          instagram: true,
          linkedin: true,
        },
      },
    },
  });
  return posts;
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
  const parsedId = Number(id);
  if (isNaN(parsedId)) throw new Error("Invalid Post ID");

  const post = await prisma.post.findUnique({
    where: { id: parsedId },
    include: {
      postChannels: {
        where : {
          postId : parsedId,
        },
        select: {
          channelId: true,
          youtube: {
            select: {
              videoId: true,
              title: true,
              description: true,
              tags: true,
              categoryId: true,
              privacyStatus: true,
              selfDeclaredMadeForKids: true,
              analytics: true,
            },
          },
          instagram: true,
          linkedin: true,
          channel: {
            select: {
              accessToken: true,
              refreshToken: true,
              pageName: true,
              pageId: true, 
              expiryDate : true
            },
          },
        },
      },
      User: {
        select: {
          name: true,
        },
      },
    },
  });

  if (!post) {
    throw new Error(`Post with id ${id} not found`);
  }

  return post;
};
  

const createPost = async (data) => {
  const post = await prisma.post.create({
    data: {
      title : data.title,
      caption : data.caption,
      clubId : parseInt(data.clubId),
      createdBy : parseInt(data.createdBy),
      scheduledAt : data.scheduledAt,
      createdAt: now
    },
  });
  return post;
}

const createChannelPost = async (data) => {
  const channelPost = await prisma.postChannel.create({
    data : {
      channelId : parseInt(data.channelId),
      postId : parseInt(data.postId)
    }
  })

  return channelPost;
}


const createYoutubePost = async(data)=> {
  const youtubePost = await prisma.youTubePost.create({
    data : {
      postChannelId : parseInt(data.postChannelId),
      title : data.title,
      description : data.description || "",
      videoUrl : data.videoUrl,
      tags : data.tags,
      categoryId : parseInt(data.category),
      privacyStatus : data.privacyStatus,
      selfDeclaredMadeForKids :  data.selfDeclaredMadeForKids
    }
  })

  return youtubePost;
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
  createPost, 
  createChannelPost,
  createYoutubePost,
  update
}