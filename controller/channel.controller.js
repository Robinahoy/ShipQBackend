const jwt = require("../utils/jwt");
const channelModel = require("../model/channels");
const youtubeService = require("../service/youtubeService");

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
    // 🔹 Step 1: Verify auth
    await jwt.verifyToken(req);

    // 🔹 Step 2: Extract body fields
    const { authCode, platform, clubId, platformId } = req.body;

    // 🔹 Step 3: Input validation
    if (!authCode || !platform || !clubId || !platformId) {
      return res.status(400).json({
        error: "Missing required fields: authCode, platform, clubId, platformId",
      });
    }

    let tokenResponse, channelDetails;

    // 🔹 Step 4: Handle platform logic
    switch (platform.toLowerCase()) {
      case "youtube":
        try {
          tokenResponse = await youtubeService.exchangeCodeForTokens(authCode);

          if (!tokenResponse?.accessToken) {
            return res.status(400).json({ error: "Failed to exchange auth code for tokens" });
          }

          channelDetails = await youtubeService.getChannelDetails(tokenResponse);

          if (!channelDetails) {
            return res.status(400).json({ error: "Failed to fetch channel details" });
          }
        } catch (err) {
          console.error("YouTube API error:", err.message || err);
          return res.status(502).json({ error: "YouTube API request failed" });
        }
        break;

      case "instagram":
        // TODO: Implement Instagram logic later
        return res.status(501).json({ error: "Instagram integration not implemented yet" });

      default:
        return res.status(400).json({ error: `Unsupported platform: ${platform}` });
    }

    // 🔹 Step 5: Save to DB
    let channel;
    try {
      channel = await channelModel.create(tokenResponse, channelDetails, clubId, platformId);
    } catch (dbErr) {
      console.error("DB Error while creating channel:", dbErr.message || dbErr);
      return res.status(500).json({ error: "Database error while creating channel" });
    }

    // 🔹 Step 6: Success
    return res.status(201).json({
      message: "Channel created successfully!",
      channel,
    });

  } catch (err) {
    console.error("Server error:", err.message || err);
    return res.status(500).json({ error: "Unexpected server error" });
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
  disableChannel,
};
