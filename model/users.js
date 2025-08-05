const { prisma } = require("../config/prisma.config");
const now = new Date();

const create = async ({ email, password, name, provider }) => {
  // To create a new user
  const newUser = await prisma.user.create({
    data: {
      email,
      password: password ?? null,
      name,
      provider,
      createdAt: now,
      updatedAt: now,
    },
  });

  console.log("New user created in model :", newUser);
  // Create user settings after user creation
  const userSettings = await prisma.profileSettings.create({
    data: {
      userId: newUser.id,
    },
  });
  // Return the new user along with settings
  newUser.settings = userSettings;

  return newUser;
};

const findByEmail = async (email) => {
  const user = await prisma.user.findUnique({
    where: { email },
  });
  return user;
};

const updatePasswordByEmail = async (email, password) => {
  const user = await prisma.user.update({
    where: {
      email,
    },
    data: {
      password,
      updatedAt: now,
    },
  });

  return user;
};

const findById = async (id) => {
  const user = await prisma.user.findUnique({
    where: {
      id,
    },
  });
  return user;
};

const findByClub = async (club_id) => {
  const users = await prisma.userClubRole.findMany({
    where: {
      clubId: parseInt(club_id),
    },
    include: {
      //Fetches the user and club details
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          is_active: true,
          createdAt: true,
          updatedAt: true,
        },
      },
      club: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });
  return users;
};

const update = async (id, data) => {
  const user = await prisma.user.update({
    where: {
      id: parseInt(id),
    },
    data: {
      ...data,
      updatedAt: now,
    },
  });
  return user;
};

const updateUserStatus = async (id, is_active) => {
  const user = await prisma.user.update({
    where: {
      id,
    },
    data: {
      is_active: is_active ?? false,
      updatedAt: now,
    },
  });
  return user;
};

// Function to update user settings
const updateUserSettings = async (userId, data) => {
  const updatedSettings = await prisma.profileSettings.update({
    where: {
      userId: parseInt(userId),
    },
    data: {
      ...data,
      updatedAt: now,
    },
  });
  return updatedSettings;
};

// Function to get user settings by user ID
const findUserSettingsById = async (userId) => {
  const settings = await prisma.profileSettings.findUnique({
    where: {
      userId: parseInt(userId),
    },
  });
  return settings;
};

module.exports = {
  create,
  findByEmail,
  updatePasswordByEmail,
  updateUserSettings,
  update,
  findById,
  findByClub,
  findUserSettingsById,
  updateUserStatus,
};

// Note : Need to add required feilds in the return statement eg. club_name
