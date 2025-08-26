const jwt = require("../utils/jwt");
const channelModel = require("../model/channels");

const getAllChannel = async (req, res) => {
  try {
        await jwt.verifyToken(req);
    const channel = await channelModel.findAll();
    if (!channel && channel.length == 0) {
      return res.status(200).json({ message: "No channel found !" });
    }
    return res
      .status(200)
      .json({ message: "Channels fetched successfully !", channels });
  } catch (e) {
    return res.status(500).json({ error: "Something went wrong !" });
  }
};

const getChannelById = async (req, res) => {
  try {
    await jwt.verifyToken(req);
    const channelId = req.params.channelId;
    if (!channelId) {
      return res.status(400).json({ error: "Channel ID is required !" });
    }
    const channel = await channelModel.findById(channelId);

    if (!channel) {
      return res.status(404).json({ error: "Channel not found !" });
    }
    return res
      .status(200)
      .json({ message: "Channel fetched successfully !", channel });
  } catch (e) {
    return res.status(500).json({ error: "Something went wrong !" });
  }
};


const getChannelByClub = async (req, res) => {
  try {
    await jwt.verifyToken(req);
    const clubId = req.params.clubId;
    if (!clubId) {
      return res.status(400).json({ error: "Club ID is required !" });
    }
    const channels = await channelModel.findByClubId(clubId);
    console.log("The channel data are:", channels);

    if (!channels && channels.length == 0) {
      return res
        .status(404)
        .json({ error: "Channel not found for this club !" });
    }
    return res.status(200).json({
      message: "Channel fetched successfully !",
      channel: channels.map((channel) => ({
        id: channel.id,
        clubId: channel.clubId,
        clubName: channel.club.name,
        pageId: channel.pageId,
        pageName: channel.pageName,
        accessToken: channel.accessToken,
        refreshToken: channel.refreshToken,
        platformId: channel.platformId,
        platformName: channel.platform.name,
        expiryDate: channel?.expiryDate,
        is_active: channel.is_active,
      })),
    });
  } catch (e) {
    return res.status(500).json({ error: "Something went wrong !" });
  }
};



const createChannel = async (req, res) => {
  try {
    const decodedToken = await jwt.verifyToken(req);
    const userId = decodedToken.userId;
    const { pageId, pageName, accessToken, clubId, platformId, expiryDate, refreshToken  } = req.body;
    if (!clubId || !message || !type) {
      return res
        .status(400)
        .json({
          error: "Missing required fields like pageId, pageName, accessToken, clubId, platformId, expiryDate, refreshToken !",
        });
    }
    const channel = await channelModel.create(pageId, pageName, accessToken, clubId, platformId, expiryDate, refreshToken);
    return res
      .status(201)
      .json({ message: "Channel created successfully !", channel });
  } catch (e) {
    return res.status(500).json({ error: "Something went wrong !" });
  }
};

const disableChannel = async (req, res) => {
  try {
    await jwt.verifyToken(req);
    const channelId = req.params.feedbackId;
    if (!channelId) {
      return res.status(400).json({ error: "Channel ID is missing !" });
    }
    await channelModel.softDelete(channelId);
    return res.status(200).json({ message: "Channel deleted successfully !" });
  } catch (e) {
    return res.status(500).json({ error: "Something went wrong !" });
  }
};


module.exports = {
    getAllChannel, 
    getChannelById,
    getChannelByClub,
    createChannel,
    disableChannel
}