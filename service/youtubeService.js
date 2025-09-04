const axios = require("axios");
require("dotenv").config();
const { google } = require("googleapis");
const postModel = require("../model/posts");
const channelModel = require("../model/channels");
const storeFile = require("../utils/storeFile");
const e = require("express");


// Youtube specific function
const exchangeCodeForTokens = async (authCode) => {
  if (!authCode) throw new Error("Missing authCode");

  try {
    const params = new URLSearchParams();
    params.append("code", authCode);
    params.append("client_id", process.env.CLIENT_ID);
    params.append("client_secret", process.env.CLIENT_SECRET);
    params.append(
      "redirect_uri",
      "http://localhost:5173/api/youtube/uploadVideoInYoutube"
    );
    params.append("grant_type", "authorization_code");

    const response = await axios.post(
      "https://oauth2.googleapis.com/token",
      params.toString(),
      {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
      }
    );

    console.log("✅ Token exchange successful!", response.data);
    const expiryDate = new Date(Date.now() + response.data.expires_in * 1000);
    console.log("The expiry date is:", expiryDate);


    return {
      accessToken: response.data.access_token,
      refreshToken: response.data.refresh_token,
      expiresIn: expiryDate,
    };
  } catch (err) {
    console.error(
      "❌ Error exchanging code for tokens:",
      err.response?.data || err.message
    );
    throw err;
  }
};

const getChannelDetails = async (tokenResponse) => {
  if (
    !tokenResponse ||
    (!tokenResponse.accessToken && !tokenResponse.refreshToken)
  )
    throw new Error("Missing tokens");
  // 1️⃣ Create an OAuth2 client and set the credentials
  const oauth2Client = new google.auth.OAuth2(
    process.env.CLIENT_ID,
    process.env.CLIENT_SECRET
  );
  oauth2Client.setCredentials({
    access_token: tokenResponse.accessToken,
    refresh_token: tokenResponse.refreshToken,
  });

  // create an instance of youtube to get channel data
  const youtube = google.youtube({ version: "v3", auth: oauth2Client });

    console.log("Get channel data");

  // fetch the users channel details
  try {
    const response = await youtube.channels.list({
      part: ["snippet", "statistics", "contentDetails"],
      mine: true,
    });
    console.log("Channel details:", response);

    const channel = response.data.items[0];
    console.log("Channel details:", channel);;

    return channel;
  } catch (err) {
    console.error("Error fetching channel details:", err);
    throw err;
  }
};

const getPostDetails = async (postId) => {
  const postDetails = await postModel.findById(postId);

  console.dir(postDetails, { depth: null });

  const oauth2Client = new google.auth.OAuth2(
    process.env.CLIENT_ID,
    process.env.CLIENT_SECRET
  );

  // Set initial credentials
  oauth2Client.setCredentials({
    access_token: postDetails.postChannels[0].channel.accessToken,
    refresh_token: postDetails.postChannels[0].channel.refreshToken,
  });

  // Refresh if expired
  if (new Date() >= new Date(postDetails.postChannels[0].channel.expiryDate)) {
    const newTokens = await oauth2Client.refreshToken(
      postDetails.postChannels[0].channel.refreshToken
    );
    console.log("The new tokens are:", newTokens);
    oauth2Client.setCredentials({
      access_token: newTokens.tokens.access_token,
      refresh_token: postDetails.postChannels[0].channel.refreshToken,
    });
    // Update DB here with new access token ...................................................Need to implement.........................................................................
    // await channelModel.updateChannelTokens(
    //   postDetails.postChannels[0].channel.id,
    //   {
    //     accessToken: newTokens.tokens.access_token,
    //     expiryDate: new Date(Date.now() + newTokens.tokens.expires_in * 1000),
    //   }
    // );
    console.log("Access token refreshed and updated in DB");
  }

  // const youtubeAnalytics = google.youtubeAnalytics({
  //   version: "v2",
  //   auth: oauth2Client,
  // });

  const youtube = google.youtube({ version: "v3", auth: oauth2Client });

  // To get last 30 days data by default
  const today = new Date();
  const last30 = new Date();
  last30.setDate(today.getDate() - 30);

  // try {
  //   const res = await youtubeAnalytics.reports.query({
  //     ids: `channel==MINE`,
  //     startDate:  startDate || last30.toISOString().split("T")[0],
  //     endDate:  endDate || today.toISOString().split("T")[0],
  //     metrics: "views,likes,comments,estimatedMinutesWatched",
  //     dimensions: "video",
  //     filters: `video==${postDetails.postChannels[0].youtube.videoId}`,
  //   });

  //   console.dir(res.data, { depth: null });

  //   if (!res.data.rows || !res.data.rows.length) {
  //     return { message: "No analytics data available yet." };
  //   }

  //   return res.data;
  // } catch (err) {
  //   console.error("Error fetching post details:", err);
  //   throw err;
  // }

  try {
    const res = await youtube.videos.list({
      part: "statistics,snippet", // snippet optional, includes title, description
      id: postDetails.postChannels[0].youtube.videoId,
    });

    if (!res.data.items || !res.data.items.length) {
      return { message: "Video not found." };
    }

    const video = res.data.items[0];
    const stats = video.statistics;

    try {
      const commentsResponse = await youtube.commentThreads.list({
        part: "snippet, replies",
        videoId: postDetails.postChannels[0].youtube.videoId,
        maxResults: 50, // max per page, use pagination for more
        order: "time", // or "time" for newest first
        textFormat: "plainText", // returns plain text comments
      });

      // To get all comment replies that are related to an parent comment
      //       const repliesResponse = await youtube.comments.list({
      //   part: "snippet",
      //   parentId: PARENT_COMMENT_ID,
      //   maxResults: 50,
      //   textFormat: "plainText",
      // });

      if (!commentsResponse.data.items || !commentsResponse.data.items.length) {
        return { message: "No comments found." };
      }

      // Map results to a simpler structure
      const comments = commentsResponse.data.items.map((item) => ({
        commentId: item.id,
        author: item.snippet.topLevelComment.snippet.authorDisplayName,
        text: item.snippet.topLevelComment.snippet.textDisplay,
        likeCount: item.snippet.topLevelComment.snippet.likeCount,
        publishedAt: item.snippet.topLevelComment.snippet.publishedAt,
      }));

      return {
        status : postDetails.status,
        videoId: video.id,
        title: video.snippet?.title,
        views: stats.viewCount || 0,
        likes: stats.likeCount || 0,
        commentsCount: stats.commentCount || 0,
        description : video.snippet?.description || "",
        tags : video.snippet?.tags || [],
        createdAt : video.snippet?.publishedAt || null,
        estimatedMinutesWatched: stats.estimatedMinutesWatched || 0,
        comments,
      };
    } catch (err) {
      console.error("Error fetching comments:", err);
      throw err;
    }
  } catch (err) {
    console.error("Error fetching real-time video stats:", err);
    throw err;
  }
};


// Function to delete comment - need to pass the postId to get the channel details
const deleteComment = async (commentId, postId) => {

  const channelData = await postModel.findById(postId);
  console.log("The channel data is:", channelData);

    const oauth2Client = new google.auth.OAuth2(process.env.CLIENT_ID, process.env.CLIENT_SECRET);

  // Set initial credentials
  oauth2Client.setCredentials({
    access_token: postDetails.postChannels[0].channel.accessToken,
    refresh_token: postDetails.postChannels[0].channel.refreshToken,
  });


  const youtube = google.youtube({ version: "v3", auth: oauth2Client });
  try {
    await youtube.comments.delete({ id: commentId });
    console.log(`Comment ${commentId} deleted successfully.`);
  } catch (err) {
    console.error("Error deleting comment:", err);
    throw err;
  }
};


const schedulePost = async (postData, postFile) => {
    try {
const scheduledAtUTC = new Date(postData.scheduledAt); // Date object, already UTC if ISO string

console.log("DB scheduledAt:", scheduledAtUTC);
console.log("Current time:", new Date().toISOString());

console.log("the schedukled time is:",scheduledAtUTC);  
        // 1. Create generic post
        const genericPost = await postModel.createPost({
          title: postData.title,
          caption: postData.description,
          clubId: postData.clubId,
          createdBy: postData.createdBy,
          scheduledAt:scheduledAtUTC,
        });

        console.log("The post data from the db are:", genericPost);

        // 2. Create channel post
        const channelPosts = await postModel.createChannelPost({
          channelId: postData.channelId,
          postId: genericPost.id,
        });

        // 3. Store the uploaded file and get the path
        let videoUrl = null;
        if (postFile) {
          videoUrl = storeFile(postFile);
        }

        console.log("The channel post data are:", channelPosts);

        // parse the string tags into normal array
        if (typeof postData.tags === "string") {
          postData.tags = JSON.parse(postData.tags);
        }

        // Convert the string value to boolean
        postData.selfDeclaredMadeForKids =
          postData.selfDeclaredMadeForKids === "true";

        // 4. Create YouTube post
        const youtubePost = await postModel.createYoutubePost({
          postChannelId: channelPosts.id,
          title: postData.title,
          description: postData.description,
          videoUrl,
          tags: postData.tags,
          category: postData.category,
          privacyStatus: postData.privacyStatus,
          selfDeclaredMadeForKids: postData.selfDeclaredMadeForKids,
        });

        return youtubePost;

    } catch (error) {
        console.error("Error scheduling YouTube post:", error);
        throw new Error("Failed to schedule post. Please try again.");
    }
};

const uploadPost = async (postData)=> {
  
}


module.exports = {
  exchangeCodeForTokens,
  getChannelDetails,
  schedulePost,
  getPostDetails,
  uploadPost,
  deleteComment
};


// Note : need to change the getPostdetails to fetch from the db with condition (3 hrs)