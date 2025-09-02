// google apis 
const { google } = require("googleapis");
const fs = require("fs");
const path = require("path")

// youtubeIntegration.js
class youtubeIntegration {
  
  async uploadVideoToYouTube({
    clientId,
    clientSecret,
    redirectUri = "http://localhost:5000/api/youtube/uploadVideoInYoutube",
    tokens,
    filePathOrStream,
    title,
    description = "",
    tags = [],
    privacyStatus = "private"
  }) {
    if (!clientId || !clientSecret) throw new Error("Missing clientId/clientSecret");
    if (!tokens || (!tokens.access_token && !tokens.refresh_token))
      throw new Error("Missing tokens");
    if (!filePathOrStream) throw new Error("Missing filePathOrStream");
    if (!title) throw new Error("Missing title");

    // create an instance of oAuth on behalf of application
    const oauth2Client = new google.auth.OAuth2(clientId, clientSecret, redirectUri);
    
    // connect the oAuth instance to user's token 
    oauth2Client.setCredentials(tokens);

    let mediaBody;

    // 1️⃣ Multer buffer upload
      if (filePathOrStream.buffer && Buffer.isBuffer(filePathOrStream.buffer)) {
        const tempDir = path.join(__dirname, "temp"); // e.g., projectFolder\temp
        if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true });

        const tempPath = path.join(
          tempDir,
          `${Date.now()}-${filePathOrStream.originalname}`
        );
        fs.writeFileSync(tempPath, filePathOrStream.buffer);

      mediaBody = fs.createReadStream(tempPath);

      // 2️⃣ File path string
    } else if (typeof filePathOrStream === "string") {x
      if (!fs.existsSync(filePathOrStream))
        throw new Error("Video file does not exist");
      mediaBody = fs.createReadStream(filePathOrStream);

      // 3️⃣ Readable stream
    } else if (typeof filePathOrStream.pipe === "function") {
      mediaBody = filePathOrStream;
    } else {
      throw new Error("Invalid video input");
    }

    try {
            console.log("Upload function!!!!");

      const youtube = google.youtube({ version: "v3", auth: oauth2Client });
      const res = await youtube.videos.insert({
        part: "snippet,status",
        requestBody: {
          snippet: { title, description, tags },
          status: { privacyStatus }
        },
        media: { body: mediaBody }
      });

      // Separate tokens explicitly
      //need to add expiry date 
      const { access_token, refresh_token } = oauth2Client.credentials;
      // console.log("expiry date : ",expiry_date);
      return {
        success: true,
        videoId: res.data.id,
        data: res.data,
        accessToken: access_token,
        refreshToken: refresh_token,
      };
    } catch (err) {
      throw new Error(`YouTube upload failed: ${err.message}`);
    }
  }

  
}

module.exports = { youtubeIntegration: new youtubeIntegration() };
