const jwt = require("../utils/jwt");
const feedbackModel = require("../model/feedback");

const getAllFeedback = async (req, res) => {
  try {
    await jwt.verifyToken(req);
    const feedback = await feedbackModel.findAll();
    if (!feedback && feedback.length == 0) {
      return res.status(200).json({ message: "No feedback found !" });
    }
    return res
      .status(200)
      .json({ message: "Feedback fetched successfully !", feedback });
  } catch (e) {
    return res.status(500).json({ error: "Something went wrong !" });
  }
};

const getFeedbackById = async (req, res) => {
  try {
    await jwt.verifyToken(req);
    const feedbackId = req.params.feedbackId;
    if (!feedbackId) {
      return res.status(400).json({ error: "Feedback ID is required !" });
    }
    const feedback = await feedbackModel.findById(feedbackId);

    if (!feedback) {
      return res.status(404).json({ error: "Feedback not found !" });
    }
    return res
      .status(200)
      .json({ message: "Feedback fetched successfully !", feedback });
  } catch (e) {
    return res.status(500).json({ error: "Something went wrong !" });
  }
};

const createFeedback = async (req, res) => {
  try {
    const decodedToken = await jwt.verifyToken(req);
    const userId = decodedToken.userId;
    const { clubId, message, type } = req.body;
    if (!clubId || !message || !type) {
      return res
        .status(400)
        .json({
          error: "Missing required fields like clubId, message and type !",
        });
    }
    const feedback = await feedbackModel.create(userId, clubId, message, type);
    return res
      .status(201)
      .json({ message: "Feedback created successfully !", feedback });
  } catch (e) {
    return res.status(500).json({ error: "Something went wrong !" });
  }
};

const softDeleteFeedback = async (req, res) => {
  try {
    await jwt.verifyToken(req);
    const feedbackId = req.params.feedbackId;
    if (!feedbackId) {
      return res.status(400).json({ error: "Feedback ID is missing !" });
    }
    await feedbackModel.softDelete(feedbackId);
    return res.status(200).json({ message: "Feedback deleted successfully !" });
  } catch (e) {
    return res.status(500).json({ error: "Something went wrong !" });
  }
};


module.exports = {
    getFeedbackById, 
    getAllFeedback,
    createFeedback,
    softDeleteFeedback
}