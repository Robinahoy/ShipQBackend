
const { fetchUserGoogleAuthTokenModel } = require("../model/fetch_google_auth_token");
const youtubeIntegration = require("../social_media_integration/youtube_integration");
const { z } = require("zod");


//validation for all methods like post,get,put, delete
const customValidationForFields = (
    numberFields = [],
    stringFields = [],
    fileFields = [],
    optionalFields = []
) => {
    const shape = {};

    numberFields.forEach((field) => {
        let schema = z.number({ required_error: `${field.name} is required` })
            .positive({ message: `${field.name} must be positive number` });
        if (field.maxLen) {
            schema = schema.max(field.maxLen, { message: `${field.name} should not exceed ${field.maxLen}` });
        }
        shape[field.name] = schema;
    });

    stringFields.forEach((field) => {
        let schema = z.string({ required_error: `${field.name} is required` });
        if (field.maxLen) {
            schema = schema.max(field.maxLen, { message: `${field.name} should not exceed ${field.maxLen} characters` });
        }
        shape[field.name] = schema;
    });

    fileFields.forEach((field) => {
        shape[field.name] = z.any().refine(
            (file) => file && file.size <= field.size,
            { message: `The file size should not exceed ${Math.round(field.size / 1024 / 1024)} MB` }
        );
    });

    optionalFields.forEach((field) => {
        if (field.type === "string") {
            let schema = z.string();
            if (field.maxLen) {
                schema = schema.max(field.maxLen, { message: `${field.name} should not exceed ${field.maxLen} characters` });
            }
            shape[field.name] = schema.optional();
        } else if (field.type === "number") {
            let schema = z.number();
            if (field.maxLen) {
                schema = schema.max(field.maxLen, { message: `${field.name} should not exceed ${field.maxLen}` });
            }
            shape[field.name] = schema.optional();
        }
    });

    return z.object(shape);
};





class youtubeIntegrationService {
    response(status, message) {
        return {
            status,
            message
        }
    }
    async uploadVideo(requestData) {
        const validateRequestData =  customValidationForFields([], [{name:"clientId"},
            {name:"clientSecret"},
            {name:"tokens"},
            {name:"title",maxLen:100},
            {name:"description",maxLen:5000},
            {name:"tags"},
            {name:"privacyStatus"}], [{name:"filePathOrStream",size: 256 * 1024 ** 3}], []
        )
        const { clubId, ...otherData } = requestData;
        const fetchToken = await fetchUserGoogleAuthTokenModel(clubId)

        const payload = {
            clientId: process.env.CLIENT_ID,
            clientSecret: process.env.CLIENT_SECRET,
            tokens: fetchToken.token,
            ...otherData
        }
        console.log("Payload: ",payload)
        const validatedRequestData = validateRequestData.safeParse(payload);
        if (!validatedRequestData.success) {
            const errorMessage = validatedRequestData.error.issues.map(
                issue => `${issue.path.join(".")}-${issue.message}`
            )
            return this.response(400, errorMessage)
        } else {

            const youtubeIntegrationRes = youtubeIntegration(payload);
            console.log("Youtube api res: ", youtubeIntegrationRes.videoId, youtubeIntegrationRes.data)
            return this.response(youtubeIntegrationRes.success ? 200 : 400, youtubeIntegrationRes.data ? "Video uploaded to your youtube channel" :
                "Couldn't upload video in youtube ")

        }
    }

}



module.exports = { youtubeIntegrationService: new youtubeIntegrationService }