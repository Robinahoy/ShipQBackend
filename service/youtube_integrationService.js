const {
  youtubeIntegration,
} = require("../social_media_integration/youtube_integration");
const {
  fetchUserGoogleAuthTokenModel,
} = require("../model/fetch_google_auth_token");
const { google } = require("googleapis");

const { z } = require("zod");
const fs = require("fs");

const {
  updateAccessTokenDataModel,
} = require("../model/update_access_token_data");

//validation for all methods like post,get,put, delete
const customValidationForFields = (
  numberFields = [],
  stringFields = [],
  arrayFields = [],
  fileFields = [],
  objectFields = [],
  optionalFields = []
) => {
  const shape = {};

  // number validation
  numberFields.forEach((field) => {
    let schema = z
      .number({ required_error: `${field.name} is required` })
      .positive({ message: `${field.name} must be positive number` });
    if (field.maxLen) {
      schema = schema.max(field.maxLen, {
        message: `${field.name} should not exceed ${field.maxLen}`,
      });
    }
    shape[field.name] = schema;
  });

  // string validation
  stringFields.forEach((field) => {
    let schema = z.string({ required_error: `${field.name} is required` });
    if (field.maxLen) {
      schema = schema.max(field.maxLen, {
        message: `${field.name} should not exceed ${field.maxLen} characters`,
      });
    }
    shape[field.name] = schema;
  });

  // array validation
  arrayFields.forEach((field) => {
    shape[field.name] = z.array(z.string(), {
      required_error: `${field.name} is required`,
    });
  });

  // file validation
  fileFields.forEach((field) => {
    shape[field.name] = z
      .any()
      .refine((file) => {
        if (!file) return false;
        let fileSize = file.size;
        // if it's a ReadStream, get the size from fs
        if (!fileSize && file.path) {
          const stats = fs.statSync(file.path);
          fileSize = stats.size;
        }
        return fileSize <= field.size;
      }, {
        message: `The file size should not exceed ${Math.round(field.size / 1024 / 1024)} MB`,
      });
  });

  // object validation
  objectFields.forEach((field) => {
    const objShape = {};
    if (!Array.isArray(field.property)) {
      throw new Error(`property for ${field.name} must be an array`);
    }
    for (const prop of field.property) {
      objShape[prop.name] = z.string({ required_error: `${prop.name} is required` });
    }
    shape[field.name] = z.object(objShape);
  });

  // optional field validation
  optionalFields.forEach((field) => {
    let schema;
    if (field.type === "string") schema = z.string();
    else if (field.type === "number") schema = z.number();
    else if (field.type === "array") schema = z.array(z.string());
    if (field.maxLen) {
      schema = schema.max(field.maxLen, {
        message: `${field.name} should not exceed ${field.maxLen}`,
      });
    }
    shape[field.name] = schema.optional();
  });

  return z.object(shape);
};

class youtubeIntegrationService {
  response(status, message,data = {}) {
    return {
      status,
      message,
      data
    };
  }

  async uploadVideo(requestData) {
    const validateRequestData = customValidationForFields(
      [], // numberFields
      [
        { name: "clientId" },
        { name: "clientSecret" },
        { name: "title", maxLen: 255 }, // optional maxLen
        { name: "description", maxLen: 1000 },
        { name: "privacyStatus" },
      ], // stringFields
      [
        { name: "tags" }, // 👈 instead of just "tags"
      ], // arrayFields
      [{ name: "filePathOrStream", size: 256 * 1024 * 1024 }], // fileFields
      [
        {
          name: "tokens",
          property: [{ name: "access_token" }, { name: "refresh_token" }],
        },
      ] // objectFields
    );

    const { clubId, channelId, ...otherData } = requestData;
    console.log("clubId is : ", clubId);

    const fetchToken = await fetchUserGoogleAuthTokenModel(
      Number(clubId),
      Number(channelId)
    );
    if (fetchToken.status !== 200) {
      return this.response(fetchToken.status, fetchToken.message);
    }

    // Extract the token object
    const { token } = fetchToken;
    let { access_token, refresh_token, expiryDate } = token;

    let updatedExpiryDate = expiryDate; // start with existing expiry

    console.log("The expiry date is:", expiryDate);

    if (new Date() >= new Date(expiryDate)) {
      console.log("Access token expired. Refreshing...");

      const oauth2Client = new google.auth.OAuth2(
        process.env.CLIENT_ID,
        process.env.CLIENT_SECRET
      );
      const newTokens = await oauth2Client.refreshToken(refresh_token);
      console.log(newTokens)

      access_token = newTokens.tokens.access_token;
      updatedExpiryDate = new Date(
        newTokens.tokens.expiry_date
      );

      // Update DB with new access token and expiry
      await updateAccessTokenDataModel(channelId, {
        accessToken: access_token,
        refreshToken: refresh_token,
        expiryDate: updatedExpiryDate,
      });
    }


    const payload = {
      clientId: process.env.CLIENT_ID,
      clientSecret: process.env.CLIENT_SECRET,
      tokens: {
        access_token, // refreshed token
        refresh_token, // keep existing refresh token
        expiry_date: updatedExpiryDate, // always defined
      },
      ...otherData,
    };

    console.log("Payload: ", payload);

    if (typeof payload.tags === "string") {
  payload.tags = payload.tags.split(",").map(tag => tag.trim());
}



    const validatedRequestData = validateRequestData.safeParse(payload);
    if (!validatedRequestData.success) {
      console.log("Contained data");
      const errorMessage = validatedRequestData.error.issues.map(
        (issue) => `${issue.path.join(".")}-${issue.message}`
      );
      console.log(errorMessage);
      return this.response(400, errorMessage);
    } else {
      const youtubeIntegrationRes =
        await youtubeIntegration.uploadVideoToYouTube(payload);
      console.log(
        "Youtube api res: ",
        youtubeIntegrationRes.videoId,
        youtubeIntegrationRes.data
      );
      if (
        (youtubeIntegrationRes.accessToken, youtubeIntegrationRes.refreshToken)
      ) {
        const { accessToken, refreshToken } = youtubeIntegrationRes;
        const tokenData = {
          accessToken: accessToken,
          refreshToken: refreshToken,
        };
        //call a function to update the access tokens and date
        await updateAccessTokenDataModel(Number(channelId), tokenData);
      }
      return this.response(
        youtubeIntegrationRes.data ? 200 : 400,
        youtubeIntegrationRes.data
          ? "Video uploaded to your youtube channel"
          : "Couldn't upload video in youtube ",
        youtubeIntegrationRes.data
      );
    }
  }
}

module.exports = { youtubeIntegrationService: new youtubeIntegrationService() };
