const { number } = require("zod");
const { prisma } = require("../config/prisma.config");

const fetchUserGoogleAuthTokenModel = async (clubId,channelId) => {
    console.log("Check f g token ")
    function makeResponse(status, message, token = {}) {
        console.log("Res in model:",status,message,token)
        return { status, message, token };
    }

    try {
        // Check if the club exists and is active
        const checkExistingClub = await prisma.club.findFirst({
            where: {
                id:clubId,
                is_active: true
            }
        });

        if (!checkExistingClub) {
            return makeResponse(404, "No club or active club found");
        }

        // Fetch integration settings for the club
        const club = await prisma.channel.findFirst({
            where: {
                id: channelId,
                is_active: true
            },
            select: {
                accessToken: true,
                refreshToken:true
            }
        });

        if (!club) {
            return makeResponse(404, "No active or platform token found for the club");
        }
        console.log("Token data : ",club)

        return makeResponse(200, "Access token fetched", {access_token:club.accessToken,refresh_token:club.refreshToken});

    } catch (e) {
        return makeResponse(500, `Error in fetching access token: ${e.message}`);
    }
};

module.exports = { fetchUserGoogleAuthTokenModel };
