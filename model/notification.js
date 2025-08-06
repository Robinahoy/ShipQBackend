const { parse } = require("dotenv");
const { prisma } = require("../config/prisma.config");
const now = new Date();

const create = async (title, message, type, userId) => {
    try {
        const notification = await prisma.notification.create({
            data: {
                title,
                message,
                type,
                createdAt: now,
                userId : parseInt(userId),

            }
        });
        return notification;
    } catch (error) {
        console.error("Error creating notification:", error);
        throw new Error("Failed to create notification");
    }
}   


const findByUserId = async (userId) => {
    try {
        const notifications = await prisma.notification.findMany({
            where: {
                userId: parseInt(userId)
            }
        });
        return notifications;
    } catch (error) {
        console.error("Error fetching notification by user ID:", error);
        throw new Error("Failed to fetch notification");
    }
}


module.exports = {
    create,
    findByUserId
};  