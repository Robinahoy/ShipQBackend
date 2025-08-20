const { prisma } = require("../config/prisma.config")

//update access token data
const updateAccessTokenDataModel=async(channelId,requestData)=>{
    try {
        console.log(requestData)
        const updateAccessToken=await prisma.channel.update({
            where:{
                id:channelId,
            },
            data:{
                 accessToken:requestData.accessToken, 
  refreshToken :requestData.refreshToken
            }
        })
        if(!updateAccessToken){
            throw new Error(" Couldn't update access token ")
        }else{
            return "Access token updated sucessfully"
        }
    } catch (e) {
        console.log("Error : ",e.message)
        throw new Error(`Error in updating access token ${e.message}`)
    }
}

module.exports={updateAccessTokenDataModel}