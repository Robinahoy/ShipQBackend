const jwt = require("../utils/jwt");
const ideaModel = require("../model/ideas");

//Ideas by club id
const getIdeasByClub = async (req, res) => {
  try {
    await jwt.verifyToken(req);
    const clubId = req.params.clubId;
    if (!clubId) {
      return res.status(400).json({ error: "Club ID is required" });
    }
    const idea = await ideaModel.findByClubId(clubId);
    return res
      .status(200)
      .json({ message: "Ideas fetched successfully", ideas: idea });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

//Ideas by id
const getIdeasById = async (req, res) => {
  try {
    await jwt.verifyToken(req);
    const id = req.params.id;
    if (!id) {
      return res.status(400).json({ error: "Idea ID is required" });
    }
    const idea = await ideaModel.findById(id);
    if (!idea) {
      return res.status(404).json({ error: "Invalid idead id !" });
    }
    return res.status(200).json({ message: "Idea fetched successfully", idea });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

//fetch ideas by user id
const getIdeasByUserId = async (req, res) => {
  try {
    await jwt.verifyToken(req);
    const createdBy = req.user.id;
    const ideas = await ideaModel.findByUserId(createdBy);
    return res
      .status(200)
      .json({ message: "Ideas fetched successfully", ideas });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

//create idea
const createIdea = async (req, res) => {
  try {
    await jwt.verifyToken(req);
    const { title, description, clubId } = req.body;
    const createdBy = req.user.id;

    console.log("Creating idea for user:", createdBy);

    if (!title || !clubId) {
      return res.status(400).json({ error: "Title and Club ID are required" });
    }

    const idea = await ideaModel.create(title, description, createdBy, clubId);
    return res.status(201).json({ message: "Idea created successfully", idea });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

//Update idea
const udpateIdea = async (req, res) => {
  try {
    await jwt.verifyToken(req);
    const id = req.params.id;
    const data = req.body;

    if (!id) {
      return res.status(400).json({ error: "Idea ID is required" });
    }

    const idea = await ideaModel.update(data, id);
    return res.status(200).json({ message: "Idea updated successfully", idea });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};



//Delete idea
const deleteIdea = async (req, res) => {
  try {
    await jwt.verifyToken(req);
    const id = req.params.id;

    if (!id) {
      return res.status(400).json({ error: "Idea ID is required" });
    }

    await ideaModel.deleteById(id);
    return res.status(200).json({ message: "Idea deleted successfully" });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};  

module.exports = {
  getIdeasByClub,
  getIdeasById,
  getIdeasByUserId,
  createIdea,
  udpateIdea,
  deleteIdea
};


// Note: I have to add role based access control to the above functions such as delete and update