const { prisma } = require("../config/prisma.config");
const now = new Date();

const create = async ({ email, password, name, clubId, provider }) => {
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

  return newUser;
};

// Function to create user settings after user creation
const createUserSettings = async(userId, clubId ) => {
  
  const userSettings = await prisma.profileSettings.create({
    data: {
      userId: parseInt(userId),
      defaultClubId : parseInt(clubId)
    },
  });

  return userSettings;
}


// Assign default user role when an user is created.
const assignDefaultRoles = async (userId, clubId) => {

  // Find the default roles for an user in club
   const clubSettings = await prisma.clubSettings.findUnique({
    where: { clubId: parseInt(clubId) },
    select: { defaultUserRole: true },
  });
  console.log(clubSettings);

  if (!clubSettings?.defaultUserRole) {
    throw new Error("Default role not set for the club.");
  }

  return await prisma.userClubRole.create({
    data: {
      userId : parseInt(userId),
      clubId: parseInt(clubId),
      roleId: clubSettings.defaultUserRole,
    },
  });
}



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
      id: parseInt(id),
    },
     select: {
    id: true,
    name: true,
    email: true,
    is_active: true,
    provider: true,
    createdAt: true,
    updatedAt: true,
  }
  });

  const userSettings = await prisma.profileSettings.findUnique({
    where: { userId: parseInt(id) },
    select : {
      theme : true,
      club : {
        select : {
          name: true,
          id : true,
        }
      }
    }
  });

  console.log("The user settings are:", userSettings);
  return {user, userSettings};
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
const updateUserSettings = async ( data, userId) => {
  console.log("The userId and data are:", userId, data )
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

// Function to user role in an company
const findUserRoleByClubId = async (userId, clubId) => {
  const role = await prisma.userClubRole.findUnique({
    where: {
      userId_clubId: {
        userId: parseInt(userId),
        clubId: parseInt(clubId)
      }
    },
    include: {
      role: {
        include: {
          permissions: {
            include: {
              permission: true
            }
          }
        }
      }
    }
  });


  return role;
};

module.exports = {
  create,
  createUserSettings,
  findByEmail,
  updatePasswordByEmail,
  updateUserSettings,
  update,
  findById,
  findByClub,
  findUserSettingsById,
  updateUserStatus,
  findUserRoleByClubId,
  assignDefaultRoles
};

// Note : Need to add required feilds in the return statement eg. club_name
