const jwt = require("../utils/jwt");
const ideaModel = require("../model/ideas");

//Ideas by club id
const getIdeasByClub = async (req, res) => {
  try {
    const clubId = req.params.clubId;
    if (!clubId) {
      return res.status(400).json({ error: "Club ID is required" });
    }
    const idea = await ideaModel.findByClubId(clubId);
    console.log("The ideas based on the club id are:", idea);

    if (!idea || idea.length === 0) {
      return res.status(200).json({ message: "No ideas found for this club" });
    }
    return res
      .status(200)
      .json({ message: "Ideas fetched successfully", ideas: idea.map(idea => ({
        id: idea.id,
        title: idea.title,
        description: idea.description,
        status: idea.status,
        createdById: idea.createdBy,
        createdByName: idea.User.name,
        clubId: idea.clubId,
        postId: idea.postId,
        createdAt: idea.createdAt,
        is_active: idea.is_active
      }))
      });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

//Ideas by id
const getIdeasById = async (req, res) => {
  try {
    await jwt.verifyToken(req);
    const id = req.params.ideaId;
    if (!id) {
      return res.status(400).json({ error: "Idea ID is required" });
    }
    const idea = await ideaModel.findById(id);
    if (!idea) {
      return res.status(404).json({ error: "Invalid idea id !" });
    }
    return res.status(200).json({ message: "Idea fetched successfully", idea : {
      id: idea.id,
      title: idea.title,
      description: idea.description,
      status: idea.status,
      createdById: idea.createdBy,
      ideaOwner: idea.User.name,      
      clubId: idea.clubId,
      postId: idea.postId,
      createdAt: idea.createdAt,
      is_active: idea.is_active
    } });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

//fetch ideas by user id
const getIdeasByUserId = async (req, res) => {
  try {
    const decodedToken = await jwt.verifyToken(req);
    const createdBy = decodedToken.userId;
    const ideas = await ideaModel.findByUserId(createdBy);
    console.log("The user related ideas are:", ideas);
    return res
      .status(200)
      .json({ message: "Ideas fetched successfully", 
        ideas: ideas.map(idea => ({
          id: idea.id,
          title: idea.title,
          description: idea.description,
          status: idea.status,
          createdById: idea.createdBy,
          ideaOwner: idea.User.name,
          clubId: idea.clubId,
          postId: idea.postId,
          createdAt: idea.createdAt,
          is_active: idea.is_active
        }))
      });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

//create idea
const createIdea = async (req, res) => {
  try {
    const decodedToken = await jwt.verifyToken(req);
    const { title, description, clubId, status } = req.body;
    const createdBy = decodedToken.userId;

    console.log("Creating idea for user:", createdBy);

    if (!title || !clubId) {
      return res.status(400).json({ error: "Title and Club ID are required" });
    }

    const idea = await ideaModel.create(title, description, createdBy, clubId, status);
    return res.status(201).json({ message: "Idea created successfully", idea : {
      id: idea.id,
      title: idea.title,
      description: idea.description,
      status : idea.status,
      createdBy: idea.createdBy,
      clubId: idea.clubId,
      postId : idea.postId,
      createdAt: idea.createdAt,
      is_active: idea.is_active

    } });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

//Update idea
const udpateIdea = async (req, res) => {
  try {
    await jwt.verifyToken(req);
    const id = req.params.ideaId;
    const data = req.body;

    if (!id) {
      return res.status(400).json({ error: "Idea ID is required" });
    }

    const idea = await ideaModel.update(data, id);
    return res.status(200).json({ message: "Idea updated successfully", idea : {
      id: idea.id,
      title: idea.title,
      description: idea.description,
      status: idea.status,
      createdBy: idea.createdBy,
      clubId: idea.clubId,
      postId: idea.postId,
      createdAt: idea.createdAt,
      updatedAt: idea.updatedAt,
      is_active: idea.is_active
    } });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};



//Delete idea
const deleteIdea = async (req, res) => {
  try {
    await jwt.verifyToken(req);
    const id = req.params.ideaId;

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