const { number } = require("zod");
const { prisma } = require("../config/prisma.config");

const fetchUserGoogleAuthTokenModel = async (clubId) => {
    console.log("Check f g token ")
    function makeResponse(status, message, token = null) {
        return { status, message, token };
    }

    try {
        // Check if the club exists and is active
        const checkExistingClub = await prisma.club.findFirst({
            where: {
                id:number(clubId),
                bactive: true
            }
        });

        if (!checkExistingClub) {
            return makeResponse(404, "No club or active club found");
        }

        // Fetch integration settings for the club
        const club = await prisma.channel.findFirst({
            where: {
                clubId: clubId,
                bactive: true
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

        return makeResponse(200, "Access token fetched", club);

    } catch (e) {
        return makeResponse(500, `Error in fetching access token: ${e.message}`);
    }
};

module.exports = { fetchUserGoogleAuthTokenModel };
