const axios = require("axios");
require("dotenv").config();
const { google } = require("googleapis");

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

module.exports = {
  exchangeCodeForTokens,
  getChannelDetails,
};
