const {youtubeIntegrationService} = require("../service/youtube_integrationService");

//upload video to youtube 
class youtubeIntegrationController{
   async  uploadVideo(req,res){
        try {
            console.log("req body:",req.body)
            const requestData={
                ...req.body,
                filePathOrStream:req.file
            }
        const result= await youtubeIntegrationService.uploadVideo(requestData);
            res.status(result.status).json({message:result.message, data: result.data})
        } catch (e) {
            res.status(500).json({error:`Error in uploading video to youtube ${e.message}`})
        }
    }
}

module.exports={youtubeIntegrationController:new youtubeIntegrationController}