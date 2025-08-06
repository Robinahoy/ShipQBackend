const jwt = require("../utils/jwt");
const notificationModel = require("../model/notification");

// Function to get the user related notifications
const getNotificationsByUserId = async (req, res) => {
    try {
        const decodedToken = await jwt.verifyToken(req);
        const userId = decodedToken.userId;
        console.log("Fetching notifications for user ID:", userId);
        const notifications = await notificationModel.findByUserId(userId);
        if (!notifications || notifications.length === 0) {
            return res.status(200).json({ message: "No notifications found for this user!" });
        }
        return res.status(200).json({ message: "Notifications fetched successfully", notifications });
    } catch (error) {
        console.error("Error fetching notifications:", error);
        return res.status(500).json({ error: "Internal Server Error" });
    }
}

module.exports = {
    getNotificationsByUserId
};