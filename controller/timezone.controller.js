const jwt = require("../utils/jwt");
const timezoneModel = require("../model/timezones");

// Function to get all timezones
const getAllTimezones = async (req, res) => {
  try {
    await jwt.verifyToken(req);
    const timezones = await timezoneModel.findAll();
    if (!timezones || timezones.length === 0) {
      return res.status(200).json({ message: "No timezones found!" });
    }
    return res
      .status(200)
      .json({ message: "Timezones fetched successfully", timezones });
  } catch (error) {
    console.error("Error fetching timezones:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

// Function to get timezone by ID
const getTimezoneById = async (req, res) => {
  try {
    await jwt.verifyToken(req);
    const timezoneId = req.params.timezoneId;
    if (!timezoneId) {
      return res.status(400).json({ error: "Timezone ID is required !" });
    }
    const timezone = await timezoneModel.findById(timezoneId);
    if (!timezone) {
      return res.status(404).json({ error: "Timezone not found!" });
    }
    return res
      .status(200)
      .json({ message: "Timezone fetched successfully", timezone });
  } catch (error) {
    console.error("Error fetching timezone by ID:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};


const createTimezone = async (req, res) => {
  try {
    await jwt.verifyToken(req);
    const { name, offset } = req.body;
    if (!name || !offset) {
      return res.status(400).json({ error: "Timezone name and offset are required!" });
    }
    const newTimezone = await timezoneModel.create(name, offset);
    return res
      .status(201)
      .json({ message: "Timezone created successfully", timezone: newTimezone });
  } catch (error) {
    console.error("Error creating timezone:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

module.exports = {
  getAllTimezones,
  getTimezoneById,
  createTimezone
};
