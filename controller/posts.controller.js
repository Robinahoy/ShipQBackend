const jwt = require("../utils/jwt");
const postModel = require("../model/posts");
const youtubeService = require('../service/youtubeService')

// function to get all roles
const getAllPosts = async (req, res) => {
    try {
        await jwt.verifyToken(req);
        const posts = await postModel.findAll();
        if (!posts || posts.length === 0) {
            return res.status(200).json({ message: "No posts found!" });
        }
        return res.status(200).json({ message: "Posts fetched successfully", posts });
    } catch (error) {
        console.error("Error fetching posts:", error);
        return res.status(500).json({ error: "Internal server error" });
    }
}

// Function to get role by ID
const getPostById = async (req, res) => {
    try {
      await jwt.verifyToken(req);
      const postId = req.params.postId;
      const platform = req.query.platform; // e.g., ?platform=facebook
      if (!postId) {
        return res.status(400).json({ error: "Post ID is required!" });
      }

      let post;

      switch (platform ? platform.toLowerCase() : "") {
        case "facebook":
          // post = await facebookService.getPostDetails(postId);
          break;
        case "instagram":
          // post = await instagramService.getPostDetails(postId);
          break;
        case "youtube":
          post = await youtubeService.getPostDetails(postId);
          break;
      }
      if (!post) {
        return res.status(404).json({ error: "Post not found!" });
      }
      return res
        .status(200)
        .json({ message: "Post details fetched successfully", post });
    } catch (error) {
      console.error("Error fetching post by ID:", error);
      return res.status(500).json({ error: "Internal server error" });
    }
}


const deleteComment = async (req, res) => {
  try {
    await jwt.verifyToken(req); 
    const { commentId } = req.params;
    const { platform, channelId } = req.query; // e.g., ?platform=youtube
    if (!commentId) {
      return res.status(400).json({ error: "Comment ID is required!" });
    } 

    if (!platform) {
      return res.status(400).json({ error: "Platform is required!" });
    } 

    // Delete comments based on the platform
    switch (platform ? platform.toLowerCase() : "") {
      case "youtube":
        await youtubeService.deleteComment(commentId, );
        break;
      default:
        return res.status(400).json({ error: "Unsupported platform!" });
    }
    return res.status(200).json({ message: "Comment deleted successfully" });
  } catch (error) {
    console.error("Error deleting comment:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
}


const getPostsByClub = async (req, res) => {
    try {
      await jwt.verifyToken(req);
      const clubId = req.params.clubId;
      if (!clubId) {
        return res.status(400).json({ error: "club ID is required!" });
      }
      const posts = await postModel.findByClub(clubId);
      if (!posts) {
        return res.status(404).json({ error: "posts not found!" });
      }

      const mapPostsForResponse = (posts) => {
        return posts.map((post) => {
          return {
            id: post.id,
            title: post.title,
            caption: post.caption,
            content: post.content,
            status: post.status,
            scheduledAt: post.scheduledAt,
            publishedAt: post.publishedAt,
            createdAt: post.createdAt,
            updatedAt: post.updatedAt,
            createdBy: post.User?.name || null,
            clubId: post.clubId,
            is_active: post.is_active,
            platforms: post.postChannels
              ?.filter((pc) => pc.is_active)
              .map((pc) => {
                // Find the first platform with data
                const platformEntry = Object.entries(pc).find(
                  ([key, value]) =>
                    ["youtube", "instagram", "linkedin"].includes(key) &&
                    value !== null
                );

                if (!platformEntry) return null;

                const [platformKey, platformData] = platformEntry;

                return {
                  platform: pc.channel?.platform?.name || platformKey,
                  analytics: platformData.analytics || null,
                  videoId: platformData.videoId || null,
                  title: platformData.title || null,
                  tags: platformData.tags || [],
                };
              })
              .filter(Boolean), // remove null entries
          };
        });
      };

      return res.status(200).json({
        message: "Posts details fetched successfully",
        post : mapPostsForResponse(posts),
      });
    } catch (error) {
      console.error("Error fetching post by club ID:", error);
      return res.status(500).json({ error: "Internal server error" });
    }
}


const getPostsByUser = async (req, res) => {
    try {
        await jwt.verifyToken(req);
        const userId = req.params.userId;
        if (!userId) {
            return res.status(400).json({ error: "User ID is required!" });
        }
        const posts = await postModel.findById(userId);
        if (!posts) {
            return res.status(404).json({ error: "Posts not found!" });
        }
        return res.status(200).json({ message: "Posts details fetched successfully", posts });
    } catch (error) {
        console.error("Error fetching posts by user ID:", error);
        return res.status(500).json({ error: "Internal server error" });
    }
}

// Function to create a new role
const createPost = async (req, res) => {
  try {
    await jwt.verifyToken(req);

    const postData = req.body;
    const postFile = req.file;
    console.log("The post data are:", postData);


    if (postData.platform) {
    }
    let post;

    switch (postData.platform.toLowerCase()) {
      case "facebook":
        post = await facebookService.createPost(
          clubId,
          scheduledAt,
          createdBy,
          channelId,
          platformSpecificData
        );
        break;
      case "instagram":
        post = await instagramService.createPost(
          clubId,
          scheduledAt,
          createdBy,
          channelId,
          platformSpecificData
        );
        break;
      case "youtube":
        post = await youtubeService.schedulePost(
          {
            clubId: postData.clubId,
            scheduledAt: postData.scheduledAt,
            createdBy: postData.createdBy,
            channelId: postData.channelId,
            title: postData.title,
            description: postData.description,
            category: postData.category,
            tags: postData.tags,
            selfDeclaredMadeForKids: postData.selfDeclaredMadeForKids,
            privacyStatus: postData.privacyStatus,
          },
          postFile // pass the file as the second argument
        );
        break;
      default:
        return res.status(400).json({ error: "Unsupported platform!" });
    }
    return res.status(201).json({ message: "Post created successfully", post });
  } catch (error) {
    console.error("Error creating role:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

const updatePost = async (req, res) => {
    try {
        await jwt.verifyToken(req);
        const roleId = req.params.roleId;
        const data = req.body;

        if (!roleId) {
            return res.status(400).json({ error: "Role ID is required!" });
        }

        const updatedRole = await postModel.update(roleId, data);
        if (!updatedRole) {
            return res.status(404).json({ error: "Role not found!" });
        }

        return res.status(200).json({ message: "Role updated successfully", role: updatedRole });
    } catch (error) {
        console.error("Error updating role:", error);
        return res.status(500).json({ error: "Internal server error" });
    }
}


const softDeletePost = async (req, res) => {
    try {
        await jwt.verifyToken(req);
        const roleId = req.params.roleId;
        const {status} = req.body;

        if (!roleId) {
            return res.status(400).json({ error: "Role ID is required!" });
        }

        const deletedRole = await postModel.deleteById(roleId, status);
        if (!deletedRole) {
            return res.status(404).json({ error: "Role not found!" });
        }

        return res.status(200).json({ message: "Role deleted successfully", role: deletedRole });
    } catch (error) {
        console.error("Error deleting role:", error);
        return res.status(500).json({ error: "Internal server error" });
    }
}   


module.exports = {
    getAllPosts,    
    getPostById,
    getPostsByClub,
    deleteComment,
    getPostsByUser,
    createPost,
    updatePost,
    softDeletePost
};

