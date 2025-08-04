const { prisma } = require("../config/prisma.config");
const now = new Date();


const create = async ({email, password, name, provider}) => {
  const newUser = await prisma.user.create({
    data: {
      email,
      password: password ?? null,
      name,
      provider,
      createdAt: now,
      updatedAt: now

    },
  });
  return newUser;
};

const findByEmail = async (email) => {
  const user = await prisma.user.findUnique({
    where: { email }
  });
  return user;
};

const updatePasswordByEmail = async (email, password) => {
  const user = await prisma.user.update({
    where: {
      email
    }, 
    data: {
    password,
    updatedAt: now,

    }
  });

  return user;
}

const findById = async (id) => {
  
  const user = await prisma.user.findUnique({
    where: {
      id
    }
  })
  return user;
}

const findByClub = async (club_id) => {
  const users = await prisma.user.findMany({
    where: {
      club_id
    }
  })
  return users;
}


const update = async (id, data) => {
  const user = await prisma.user.update({
    where: {
      id: parseInt(id)  
    },
    data: {
      ...data,
      updatedAt: now
    }
  });
  return user;
}


const updateUserStatus  = async (id, is_active) => {
  const user = await prisma.user.update({
    where: {
      id
    },
    data: {
      is_active: is_active ?? false,
      updatedAt: now
    }
  });
  return user; 
}



module.exports = {
  create,
  findByEmail,
  updatePasswordByEmail,
  update,
  findById,
  findByClub,
  updateUserStatus 
};


// Note : Need to add required feilds in the return statement eg. club_name 