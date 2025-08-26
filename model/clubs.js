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



const createClubSettings = async (clubId, timezoneId, roleId) => {

const settings = await prisma.clubSettings.create({
    data: {
      clubId: clubId,
      timezoneId: parseInt(timezoneId), // Default to 'Asia/Kolkata' or any default timezone
      defaultUserRole : parseInt(roleId),
      createdAt: now,
      updatedAt: now,
    },
  });
return settings;

}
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


// Function to get club settings by club ID
const updateClubSettings = async (data, clubId) => {
  const clubSettings = await prisma.clubSettings.update({
    where: { clubId: parseInt(clubId) },
    data: {
      ...data,
      updatedAt: now,
    },
  });
  return clubSettings;
}


// Function to get club settings by club ID
const findClubSettingsById = async (clubId) => {
  const clubSettings = await prisma.clubSettings.findUnique({
    where: { 
      clubId: parseInt(clubId)
     },
    include: {
      timeZone: {
        select: {
          id : true,
          name : true
        }
      }, // Include the related TimeZone data
      role :{
        select : {
          name : true,
          id : true,

        }
      }
    }
  });
  return clubSettings;
};


module.exports = {
  findAll,
  findById,
  findClubSettingsById,
  create,
  createClubSettings,
  update,
  udpateClubStatus,
  updateClubSettings
};
