const { prisma } = require('../config/prisma.config')
const postModel = require('../model/posts')

const createGenericPost = async ( clubId, content, title, caption, status, scheduledAt, createdBy, platformId, channelId, platformSpecificData) => {
    try{
        const genericPost = await postModel.createPost({
        title,
        caption,
        content,
        status,
        scheduledAt,
        clubId,
        createdBy
        })

        if(!genericPost) {
            reeturn 
        }
    } catch(e){}
}


module.exports = {
createGenericPost
}