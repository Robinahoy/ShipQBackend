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
    return res.status(200).json({ message: "User fetched successfully", user });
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
    return res.json({
      message: "Users fetched successfully !",
      users: clubUsers,
    });
  } catch (e) {
    console.error("Error fetching user by ID:", error);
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

module.exports = {
  getUserById,
  getUserByClub,
  updateUser,
  deactivateUser
};
