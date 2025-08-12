//validation for all methods like post,get,put, delete

const { fetchUserGoogleAuthTokenModel } = require("../model/fetch_google_auth_token");
const youtubeIntegration = require("../social_media_integration/youtube_integration");

const customValidationForFields=async (numberFields=[name,maxLen],stringFields=[name,maxLen],optinalFields=[name,type])=>{
    const shape={};
    numberFields.forEach((field)=>{
        shape[field.name]=z.number(`${field.name} must be an number`).positive(`${field.name} must be positive number`).max(maxLen,`${field.name} should not exceed  ${field.maxLen} letters`);
    })
    stringFields.forEach((field)=>{
        shape[field.name]=z.string(`${field.name} must be string.`).max(maxLen,`${field.name} should not exceed  ${field.maxLen} letters`);
    })
    optinalFields.forEach((field)=>{
        shape[field]=z.field.type(`${field.name} must be ${field.fieldType}`).optinal()
    })
    return z.object(shape)
}




class youtubeIntegrationService{
    response (status,message){
        return{
            status,
            message
        }
    }
    uploadVideo(requestData){
        const validateRequestData=customValidationForFields("",["clientId",
            "clientSecret",
            "tokens",
            "filePathOrStream",
            "title",
            "description",
            "tags",
            "privacyStatus"]
        )
         const {clubId, ...otherData}=requestData;
        const  payload={
            clientId:process.env.CLIENT_ID,
            clientSecret:process.env.CLIENT_SECRET,
            tokens:fetchToken.token,
            otherData
        }
        const fetchToken= fetchUserGoogleAuthTokenModel(payload)
        const validatedRequestData=validateRequestData.safeParse(requestData);
        if(!validatedRequestData.success){
 const errorMessage=validatedRequestData.error.issues.map(
            issue=>`${issue.path.join(".")}-${issue.message}`
        )      
        response(400,errorMessage)
      }else{
        
        const youtubeIntegrationRes=youtubeIntegration(payload);
        response(youtubeIntegration.status,youtubeIntegration.message)

      }
    }
}



module.exports=youtubeIntegrationService