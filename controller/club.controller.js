const jwt = require("../utils/jwt");
const clubModel = require("../model/clubs");
const { id } = require("zod/locales");

//Function to get all clubs
const getAllClubs = async (req, res) => {
  try {
    await jwt.verifyToken(req);
    const clubs = await clubModel.findAll();
    return res
      .status(200)
      .json({ message: "Clubs fetched successfully", clubs });
  } catch (error) {
    console.error("Error fetching clubs:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

//Function to get club by ID
const getClubById = async (req, res) => {
  try {
    await jwt.verifyToken(req);
    const clubId = req.params.clubId;
    if (!clubId) {
      return res.status(400).json({ error: "Club ID is required !" });
    }
    const club = await clubModel.findById(clubId);
    if (!club) {
      return res.status(404).json({ error: "Club not found!" });
    }
    return res.status(200).json({ message: "Club fetched successfully", club });
  } catch (error) {
    console.error("Error fetching club by ID:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

//Function to create a new club
const createClub = async (req, res) => {
  try {
    await jwt.verifyToken(req);
    const { name, timezoneId, roleId } = req.body;
    if (!name || !roleId) {
      return res.status(400).json({ error: "Club name and Role Id are required !" });
    }
    const newClub = await clubModel.create(name);
    await clubModel.createClubSettings(
      newClub.id,
      timezoneId,
      roleId
    );
    return res
      .status(201)
      .json({ message: "Club created successfully", club: newClub });
  } catch (error) {
    console.error("Error creating club:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

//Function to update club by ID
const updateClub = async (req, res) => {
  try {
    await jwt.verifyToken(req);
    const clubId = req.params.clubId;
    if (!clubId) {
      return res.status(400).json({ error: "Club ID is required !" });
    }
    const data = req.body;
    console.log("Data to update club:", data);
    const updatedClub = await clubModel.update(data, clubId);
    return res
      .status(200)
      .json({ message: "Club updated successfully", club: updatedClub });
  } catch (error) {
    console.error("Error updating club:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

//Function to delete club by ID
const changeClubStatus = async (req, res) => {
  try {
    await jwt.verifyToken(req);
    const clubId = req.params.clubId;
    const { status } = req.body;
    if (!clubId) {
      return res.status(400).json({ error: "Club ID is required !" });
    }
    await clubModel.udpateClubStatus(clubId, status);
    return res.status(200).json({ message: "Club deleted successfully" });
  } catch (error) {
    console.error("Error deleting club:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

//Functions to handle club settings
const getClubSettings = async (req, res) => {
  try {
    await jwt.verifyToken(req);
    const clubId = req.params.clubId;
    if (!clubId) {
      return res.status(400).json({ error: "Club ID is required !" });
    }
    const settings = await clubModel.findClubSettingsById(clubId);

    if (!settings) {
      return res
        .status(200)
        .json({ message: "No settings found for this club !" });
    }
    console.log("The club settings data are:", settings)

    return res
      .status(200)
      .json({ message: "Club settings fetched successfully", settings : {
        id: settings.id,
        clubId : settings.clubId,
        timezoneId :settings.timeZone?.id || null,
        timeZoneName : settings.timeZone?.name || null,
        defaultUserRoleId : settings.role.id,
        defaultUserRoleName : settings.role.name,
        timeFormat : settings.timeFormat,
        dateFormat : settings.dateFormat,
        startOfWeek : settings.startOfWeek,
        locale : settings.locale,
        branding: settings.branding,
        is_active : settings.is_active,
        createdAt : settings.createdAt,
        updatedAt : settings.updatedAt, 
      } });
  } catch (error) {
    console.error("Error fetching club settings:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

//Function to update club settings
const updateClubSettings = async (req, res) => {
  try {
    await jwt.verifyToken(req);
    const data = req.body;
    const clubId = req.params.clubId;
    if (!clubId) {
      return res.status(400).json({ error: "Club ID is required !" });
    }
    const updatedSettings = await clubModel.updateClubSettings(data, clubId);
    return res
      .status(200)
      .json({
        message: "Club settings updated successfully",
        settings: updatedSettings,
      });
  } catch (error) {
    console.error("Error updating club settings:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

module.exports = {
  getAllClubs,
  getClubById,
  createClub,
  updateClub,
  changeClubStatus,
  getClubSettings,
  updateClubSettings,
};
