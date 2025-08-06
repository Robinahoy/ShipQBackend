const jwt = require("../utils/jwt");
const platformModel = require("../model/platforms");


// Function to get all timezones
const getAllPlatforms = async (req, res) => {
    try {
        await jwt.verifyToken(req);
        const platforms = await platformModel.findAll();
        if (!platforms || platforms.length === 0) {
            return res.status(200).json({ message: "No platforms found!" });
        }
        return res.status(200).json({ message: "Platforms fetched successfully", platforms });
    } catch (error) {
        console.error("Error fetching platforms:", error);
        return res.status(500).json({ error: "Internal server error" });
    }
    }

// Function to get timezone by ID
const getPlatformById = async (req, res) => {   
    try {
        await jwt.verifyToken(req);
        const platformId = req.params.platformId;
        if (!platformId) {
            return res.status(400).json({ error: "Platform ID is required !" });
        }
        const platform = await platformModel.findById(platformId);
        if (!platform) {
            return res.status(404).json({ error: "Platform not found!" });
        }
        return res.status(200).json({ message: "Platform details fetched successfully", platform });
    } catch (error) {
        console.error("Error fetching platform by ID:", error);
        return res.status(500).json({ error: "Internal server error" });
    }
}

// Function to create a new platform
const createPlatform = async (req, res) => {    
    try {
        await jwt.verifyToken(req);
        const { name } = req.body;
        if (!name) {
            return res.status(400).json({ error: "Platform name is required!" });
        }
        const newPlatform = await platformModel.create(name);
        return res.status(201).json({ message: "Platform created successfully", platform: {
            id: newPlatform.id,
            name: newPlatform.name,
            logoUrl: newPlatform.logoUrl,
            createdAt: newPlatform.createdAt,
            is_active: newPlatform.is_active
        } });
    } catch (error) {
        console.error("Error creating platform:", error);
        return res.status(500).json({ error: "Internal server error" });
    }
}


// Function to update platform by ID
const updatePlatform = async (req, res) => {
    try {
        await jwt.verifyToken(req);
        const platformId = req.params.platformId;
                const data = req.body;

        if (!platformId) {
            return res.status(400).json({ error: "Platform ID is required !" });
        }
        else if (!data) {
            return res.status(400).json({ error: "No changes to be updated!" });
        }
        const udpatedPlatform = await platformModel.update(data, platformId);
        return res.status(200).json({ message: "Platform updated successfully", platform: {
            id: udpatedPlatform.id,
            name: udpatedPlatform.name,
            logoUrl: udpatedPlatform.logoUrl,
            updatedAt: udpatedPlatform.updatedAt,
            is_active: udpatedPlatform.is_active
        } });
    } catch (error) {
        console.error("Error updating platform:", error);
        return res.status(500).json({ error: "Internal server error" });
    }
};

module.exports = {
    getAllPlatforms,    
    getPlatformById,
    createPlatform,
    updatePlatform   
};