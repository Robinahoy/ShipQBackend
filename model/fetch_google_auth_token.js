const { number } = require("zod");
const { prisma } = require("../config/prisma.config");

const fetchUserGoogleAuthTokenModel = async (clubId, channelId) => {
  console.log("Check f g token ");

  // custom reposne function
  function customResponse(status, message, token = {}) {
    console.log("Res in model:", status, message, token);
    return { status, message, token };
  }

  try {
    // Check if the club exists and is active
    const checkExistingClub = await prisma.club.findFirst({
      where: {
        id: clubId,
        is_active: true,
      },
    });

    if (!checkExistingClub) {
      return customResponse(404, "No club or active club found");
    }

    // Fetch the accessToken and refreshToken for the club
    const channelToken = await prisma.channel.findFirst({
      where: {
        id: channelId,
        is_active: true,
      },
      select: {
        accessToken: true,
        refreshToken: true,
        expiryDate : true
      },
    });

    if (!channelToken) {
      return customResponse(
        404,
        "No channel token or active channel token found for this channel Id !"
      );
    }
    console.log("Token data : ", channelToken);

    return customResponse(200, "Access token fetched", {
      access_token: channelToken.accessToken,
      refresh_token: channelToken.refreshToken,
      expiryDate : channelToken.expiryDate
    });
  } catch (e) {
    return customResponse(500, `Error in fetching access token: ${e.message}`);
  }
};

module.exports = { fetchUserGoogleAuthTokenModel };
