// scheduler.js
const cron = require("node-cron");
const fs = require("fs");
const path = require("path");
const { prisma } = require("../config/prisma.config");
const {
  youtubeIntegrationService,
} = require("../service/youtube_integrationService");

const runScheduledPosts = () => {
  cron.schedule("* * * * *", async () => {
    console.log("Checking DB for pending jobs...");
    console.log("The time is:", new Date());

    try {
      const schedulePosts = await prisma.post.findMany({
        where: {
          status: "scheduled",
          scheduledAt: { lte: new Date() },
        },
      });
      console.log("The posts are:", schedulePosts);

      for (const post of schedulePosts) {
        console.log(`Executing job: ${post.id}`);

        const channelPost = await prisma.postChannel.findFirst({
          where: { postId: post.id },
        });
        if (!channelPost) continue;

        const youtubePost = await prisma.youTubePost.findUnique({
          where: { postChannelId: channelPost.id },
        });
        if (!youtubePost) continue;

        const videoPath = path.isAbsolute(youtubePost.videoUrl)
          ? youtubePost.videoUrl
          : path.join(__dirname, youtubePost.videoUrl);

        if (!fs.existsSync(videoPath)) continue;

        const videoStream = fs.createReadStream(videoPath);

        console.log("The youtube post data are:", {
          title: youtubePost.title,
          description: youtubePost.description,
          tags: youtubePost.tags,
          privacyStatus: youtubePost.privacyStatus,
          clubId: post.clubId,
          channelId: channelPost.channelId,
          filePathOrStream: videoStream,
          selfDeclaredMadeForKids: youtubePost.selfDeclaredMadeForKids,
        });

        const videoData = await youtubeIntegrationService.uploadVideo({
          title: youtubePost.title,
          description: youtubePost.description,
          tags: youtubePost.tags,
          privacyStatus: youtubePost.privacyStatus,
          clubId: post.clubId,
          channelId: channelPost.channelId,
          filePathOrStream: videoStream,
          selfDeclaredMadeForKids: youtubePost.selfDeclaredMadeForKids,
        });

        console.log("The video data are:", videoData.data.id);

        await prisma.post.update({
          where: { id: post.id },
          data: { status: "completed" },
        });

        const youtubeData = await prisma.youTubePost.update({
          where: { id: youtubePost.id },
          data: { videoId: videoData.data.id },
        });

        console.log("The video id is:", youtubeData);

        console.log(`Post ${post.id} uploaded and marked as completed.`);
      }
    } catch (err) {
      console.error("Error processing scheduled posts:", err);
    }
  });

  console.log("Scheduled posts cron job started...");
};

module.exports = runScheduledPosts;
