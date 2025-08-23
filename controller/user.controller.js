const userModel = require("../model/users");
const jwt = require("../utils/jwt");

const getUserById = async (req, res) => {
  try {
    await jwt.verifyToken(req);
    const userId = req.params.userId;
    if (!userId) {
      return res.status(400).json({ error: "User ID is required !" });
    }
    const user = await userModel.findById(userId);
    if (!user) {
      return res.status(404).json({ error: "User not found!" });
    }
    return res.status(200).json({ message: "User fetched successfully", user :{
      id : user.user.id,
      name :user.user.name,
      email:user.user.email,
      is_active : user.user.is_active,
      provider:user.user.provider,
      createdAt:user.user.createdAt,
      updatedAt:user.user.updatedAt,
      user_theme: user.userSettings.theme,
      defaultClubName :user.userSettings.club.name,
      defaultClubId:user.userSettings.club.id
    } });
  } catch (error) {
    console.error("Error fetching user by ID:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

const getUserByClub = async (req, res) => {
  try {
    await jwt.verifyToken(req);
    const clubId = req.params.clubId;
    if (!clubId) {
      return res.status(400).json({ error: "Club ID is required !" });
    }
    const clubUsers = await userModel.findByClub(clubId);
    if (!clubUsers) {
      return res.json({ message: "No users under this club !", users: [] });
    }
      const users = clubUsers.map((entry) => ({
      id: entry.user.id,
      name: entry.user.name,
      email: entry.user.email,
      is_active: entry.user.is_active,
      createdAt: entry.user.createdAt,
      updatedAt: entry.user.updatedAt,
      club: {
        id: entry.club.id,
        name: entry.club.name,
      },
    }));

    return res.json({
      message: "Users fetched successfully !",
      users:users
    });
  } catch (e) {
    console.error("Error fetching user by ID:", e.message);
    return res.status(500).json({ error: "Internal server error" });
  }
};

const updateUser = async (req, res) => {
  try {
    await jwt.verifyToken(req);
    const userId = req.params.userId;
    if (!userId) {
      return res.status(400).json({ error: "User ID is required !" });
    }
    const data = req.body;
    const updatedUser = await userModel.update(userId, data);
    return res
      .status(200)
      .json({ message: "User updated successfully", user: updatedUser });
  } catch (error) {
    console.error("Error updating user:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

// Function to change the activity status of the user
const deactivateUser = async (req, res) => {
  try {
    await jwt.verifyToken(req);
    const userId = req.params.userId;
    const status = req.body.status;
    // Check if userId and status are provided
    if (!userId && !status) {
      return res
        .status(400)
        .json({ error: "User ID and Status is required !" });
    }

    // Validate the status is of boolean type
    if (typeof is_active !== "boolean") {
      return res.status(400).json({ error: "Status must be a boolean value!" });
    }

    //Delete the user
    await userModel.updateUserStatus(userId, status);
    return res.status(200).json({ message: "User deactivated successfully" });
  } catch (error) {
    console.error("Error deactivating user:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};


//User settings functions
const getUserSettings = async (req, res) => {
  try {
    await jwt.verifyToken(req);
    const userId = req.params.userId;
    if (!userId) {
      return res.status(400).json({ error: "User ID is required !" });
    }
    const settings = await userModel.findUserSettingsById(userId);
    return res.status(200).json({ message: "User settings fetched successfully", settings });
  } catch (error) {
    console.error("Error fetching user settings:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

// Function to update user settings
const updateUserSettings = async (req, res) => {
  try { 
    await jwt.verifyToken(req);
    const userId = req.params.userId;
    const data = req.body;
    if (!userId) {
      return res.status(400).json({ error: "User ID is required !" });
    }
    const updatedSettings = await userModel.updateUserSettings(data, userId);
    return res.status(200).json({ message: "User settings updated successfully", settings: updatedSettings });
  } catch (error) {
    console.error("Error updating user settings:", error);  
    return res.status(500).json({ error: "Internal server error" });
  }
}
module.exports = {
  getUserById,
  getUserByClub,
  getUserSettings,
  updateUser,
  updateUserSettings,
  deactivateUser
  
};
