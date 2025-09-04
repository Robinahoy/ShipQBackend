// filename: google_oauth.js
const  express = require( "express");
const  { google } = require( "googleapis");
const  dotenv = require("dotenv");

dotenv.config();

const app = express();
const PORT = 3000;

// Load your credentials from environment variables
const CLIENT_ID = process.env.CLIENT_ID;
const CLIENT_SECRET = process.env.CLIENT_SECRET;
const REDIRECT_URI = "http://localhost:5173/api/youtube/uploadVideoInYoutube"

// Scopes for YouTube video upload
const SCOPES = ["https://www.googleapis.com/auth/youtube.upload","https://www.googleapis.com/auth/youtube.readonly", "https://www.googleapis.com/auth/yt-analytics.readonly",   "https://www.googleapis.com/auth/youtube.force-ssl"];

const oauth2Client = new google.auth.OAuth2(
  CLIENT_ID,
  CLIENT_SECRET,
  REDIRECT_URI
);

// Step 1: Redirect user to Google OAuth consent screen
app.get("/auth", (req, res) => {
  const authUrl = oauth2Client.generateAuthUrl({
    access_type: "offline", // ensures we get refresh token
    prompt: "consent", // always ask user for consent
    scope: SCOPES,
  });
  res.redirect(authUrl);
});

// Step 2: Handle Google OAuth callback and exchange code for tokens
app.get("/oauth2callback", async (req, res) => {
  const code = req.query.code;
  if (!code) {
    return res.status(400).json({ error: "No code returned from Google" });
  }

  try {
    const { tokens } = await oauth2Client.getToken(code);
    // tokens = { access_token, refresh_token, scope, token_type, expiry_date }

    // You can store tokens.refresh_token & tokens.access_token in your DB here
    console.log("Tokens received:", tokens);

    res.json({
      message: "Authentication successful! Save these tokens in DB.",
      tokens,
    });
  } catch (err) {
    console.error("Error exchanging code for tokens:", err);
    res.status(500).json({ error: "Failed to get tokens", details: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
  console.log(`Visit http://localhost:${PORT}/auth to start Google OAuth`);
});
