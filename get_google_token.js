


// exchange_token.js
const axios = require("axios");
require("dotenv").config();

async function exchangeCodeForTokens(authCode) {
  try {
    const response = await axios.post("https://oauth2.googleapis.com/token", {
      code: authCode,
      client_id: process.env.CLIENT_ID,       // from Google Cloud Console
      client_secret: process.env.CLIENT_SECRET, // from Google Cloud Console
      redirect_uri: "http://localhost:5173/api/youtube/uploadVideoInYoutube", // must match your OAuth setup
      grant_type: "authorization_code"
    });

    console.log("✅ Token exchange successful!");
    console.log("The Response from the google authentication server is:", response.data);
    console.log("Access Token:", response.data.access_token);
    console.log("Refresh Token:", response.data.refresh_token);
    console.log("Expires In:", response.data.expires_in, "seconds");

    // Here you can store in your DB
    // db.saveTokens(response.data.refresh_token, response.data.access_token);

  } catch (err) {
    console.error("❌ Error exchanging code for tokens:", err.response?.data || err.message);
  }
}

// Replace this with your actual "4/OA..." code from Google redirect
const AUTH_CODE = "4/0AVMBsJhG5y7Mp-H8jfU-v4uCYK7Gy2qqmCbYsaQkwYzyHNoVhIn_pYPrfpP5U2m5eZHAfA";

exchangeCodeForTokens(AUTH_CODE);
