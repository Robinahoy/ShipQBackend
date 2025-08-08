const { prisma } = require("../config/prisma.config");
const now = new Date();


const findById = async (id) => {
    const rolePermission = await prisma.rolePermission.findUnique({
        where : {
            id : parseInt(id)
        },
        include: {
            role: {
                select: {
                    name : true,
                    is_active: true
                }
            },
            permission: {  
                select: {
                    name: true,
                    is_active: true
                }
            }
        }
    });
    return rolePermission;
}


const findAll = async () => {
    return rolePermissions = await prisma.rolePermission.findMany({
        include: {
            role: {
                select: {
                    name : true,
                    is_active: true
                }
            },
            permission: {
                select: {
                    name: true,
                    is_active: true
                }
            }
        }
    }
    )
     
}


const findRolePermissionsById = async (roleId) => {
    const permissions = await prisma.rolePermission.findMany({
        where: {
            roleId : parseInt(roleId)
        }, include : {
            permission : {
                select : {
                    name : true
                }
            }
        }
    })
    return permissions;
}

const create = async (roleId, permissionId) => {
    console.log("Role and permission IDs", roleId, permissionId);
    const rolePermission = await prisma.rolePermission.create({
        data : {
            roleId: parseInt(roleId),
            permissionId : parseInt(permissionId),
        }
    });

return rolePermission;
}


const update = async (id, data) => {
    const rolePermission = await prisma.rolePermission.update({
        where : {
            id : parseInt(id)
        },
        data: {
            ...data, 
            udpatedAt: now
        }
    });
    return rolePermission;
}



const softDeleteRolePermission = async (id) => {
    const rolePermission = await prisma.rolePermission.update({
        where : {
            id : parseInt(id)
        },
        data : {
            is_active : false,
            udpatedAt : now
        }
    })
}

module.exports = {
    findAll,
    findById,
    create,
    update,
    softDeleteRolePermission,
    findRolePermissionsById
}
