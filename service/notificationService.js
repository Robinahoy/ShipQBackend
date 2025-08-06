
const notificationModel  = require('../model/notification');

// Function to store the event in database and trigger notification
const triggerNotification = async (userId,title, message, type) => {
    try {
        
        const notification = await notificationModel.create(userId,title, message, type);
        
        // Here you can add logic to trigger notifications, e.g., send email or push notification
        // For now, we will just log the notification
        console.log("Notification stored and ready to be sent:", notification);
        
        return notification;
    } catch (error) {
        console.error("Error storing event and notifying:", error);
        throw new Error("Failed to store event and notify");
    }
}

module.exports = {
    triggerNotification
};