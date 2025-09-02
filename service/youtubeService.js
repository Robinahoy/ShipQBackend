const axios = require("axios");
require("dotenv").config();
const { google } = require("googleapis");
const postModel = require("../model/posts");
const storeFile = require("../utils/storeFile")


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

    return {
      accessToken: response.data.access_token,
      refreshToken: response.data.refresh_token,
      expiresIn: response.data.expires_in,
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
    console.log("Channel details:", channel);
    // console.log("Channel ID:", channel.id);
    // console.log("Title:", channel.snippet.title);
    // console.log("Description:", channel.snippet.description);
    // console.log("Subscribers:", channel.statistics.subscriberCount);
    // console.log("Profile Image:", channel.snippet.thumbnails.default.url);

    return channel;
  } catch (err) {
    console.error("Error fetching channel details:", err);
    throw err;
  }
};

const schedulePost = async (postData, postFile) => {
    try {
const scheduledAtUTC = new Date(postData.scheduledAt); // Date object, already UTC if ISO string

console.log("DB scheduledAt:", scheduledAtUTC.toISOString());
console.log("Current time:", new Date().toISOString());

console.log("the schedukled time is:",scheduledAtUTC);
        // 1. Create generic post
        const genericPost = await postModel.createPost({
          title: postData.title,
          caption: postData.caption,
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
          videoUrl, // stored file path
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
  uploadPost
};
