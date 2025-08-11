//google apis 
const { google } = require("googleapis");
const fs = require("fs");

class youtubeIntegration{
    // uploadToYouTube.js
//
// Function: uploadVideoToYouTube(params)
// - Drop this into your backend (CommonJS).
// - It expects you to fetch the user's stored OAuth tokens from your DB and pass them in.
// - It will return the YouTube API response and any updated credentials (if refreshed).
//
// Usage example (brief):
// const result = await uploadVideoToYouTube({
//   clientId: process.env.GOOGLE_CLIENT_ID,
//   clientSecret: process.env.GOOGLE_CLIENT_SECRET,
//   redirectUri: process.env.GOOGLE_REDIRECT_URI, // optional here but good practice
//   tokens: userTokensFromDb, // { access_token, refresh_token, expiry_date? }
//   filePathOrStream: "/tmp/video.mp4", // or a Readable stream
//   title: "My Video",
//   description: "Uploaded via API",
//   tags: ["tag1","tag2"],
//   privacyStatus: "private" // "public" | "unlisted" | "private"
// });
//
// On success: returns { success: true, videoId, data, tokens }
// On failure: throws Error with .code and .details (inspect to log/store)



 uploadVideoToYouTube({
  clientId,
  clientSecret,
  redirectUri = "urn:ietf:wg:oauth:2.0:oob", // optional fallback
  tokens, // { access_token?, refresh_token?, expiry_date? }
  filePathOrStream, // string path OR Readable stream
  title,
  description = "",
  tags = [],
  privacyStatus = "private", // "public" | "unlisted" | "private"
  // optional: you can pass additional snippet/status fields if needed
}) {
  // Basic validation
  if (!clientId || !clientSecret) {
    const e = new Error("Missing clientId or clientSecret");
    e.code = "MISSING_OAUTH_CREDENTIALS";
    throw e;
  }
  if (!tokens || (!tokens.access_token && !tokens.refresh_token)) {
    const e = new Error("Missing user tokens. Need access_token or refresh_token stored for the user.");
    e.code = "MISSING_USER_TOKENS";
    throw e;
  }
  if (!filePathOrStream) {
    const e = new Error("Missing filePathOrStream (video to upload).");
    e.code = "MISSING_FILE";
    throw e;
  }
  if (!title || typeof title !== "string") {
    const e = new Error("Missing or invalid title.");
    e.code = "INVALID_METADATA";
    throw e;
  }

  // Create OAuth2 client and set credentials (from DB)
  const oauth2Client = new google.auth.OAuth2(clientId, clientSecret, redirectUri);
  oauth2Client.setCredentials(tokens);

  // Capture tokens if Google refreshes them during the request
  let refreshedCredentials = null;
  oauth2Client.on && oauth2Client.on("tokens", (newTokens) => {
    // oauth2Client.credentials will contain the merged credentials
    refreshedCredentials = { ...oauth2Client.credentials };
  });

  // Ensure media body (string path -> stream)
  let mediaBody;
  if (typeof filePathOrStream === "string") {
    // ensure file exists early
    if (!fs.existsSync(filePathOrStream)) {
      const e = new Error("Video file does not exist at provided path.");
      e.code = "FILE_NOT_FOUND";
      throw e;
    }
    mediaBody = fs.createReadStream(filePathOrStream);
  } else {
    // assume it's a Readable stream
    mediaBody = filePathOrStream;
  }

  try {
    // Force refresh/access token retrieval prior to upload (will refresh if needed)
    // getAccessToken returns a promise that resolves to a token-like value on success.
     oauth2Client.getAccessToken();

    // Prepare YouTube client with authenticated OAuth2 client
    const youtube = google.youtube({ version: "v3", auth: oauth2Client });

    // Perform the upload. For large files googleapis will use resumable upload automatically.
    const res =  youtube.videos.insert({
      part: "snippet,status",
      requestBody: {
        snippet: {
          title,
          description,
          tags,
        },
        status: {
          privacyStatus,
        },
      },
      media: {
        body: mediaBody,
      },
    });

    // On success, include any updated credentials so you can persist refresh/access tokens back to DB.
    const finalCreds = refreshedCredentials || oauth2Client.credentials || tokens;

    return {
      success: true,
      videoId: res?.data?.id || null,
      data: res?.data || null,
      tokens: finalCreds,
    };
  } catch (err) {
    // Normalize common googleapis errors (Gaxios / API errors)
    const apiErr = err?.response?.data || err;
    const message =
      apiErr?.error?.message ||
      apiErr?.message ||
      (Array.isArray(apiErr?.error?.errors)
        ? apiErr.error.errors.map((e) => e.message).join("; ")
        : "Unknown YouTube upload error");

    const out = new Error(`YouTube upload failed: ${message}`);
    // attach helpful debug details (don't leak sensitive tokens to logs in production)
    out.code = err?.response?.status || err.code || "YT_UPLOAD_ERROR";
    out.details = apiErr;
    throw out;
  }
}


}


module.exports=youtubeIntegration;