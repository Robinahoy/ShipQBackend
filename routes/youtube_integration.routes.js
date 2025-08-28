const express=require('express');
const router=express.Router();
//multer
const multer=require('multer');
const uploadVideo=multer();
const { youtubeIntegrationController } = require('../controller/youtube_integration.controller');
const { authMiddleware } = require('../middleware/authMiddleware');

router.post("/uploadVideoInYoutube",authMiddleware,uploadVideo.single('video'),(req,res)=>youtubeIntegrationController.uploadVideo(req,res))

module.exports=router;

