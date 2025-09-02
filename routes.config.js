const express = require('express');
const router = express.Router();

//configure the routes here
router.use('/auth', require('./routes/auth.routes'))

router.use('/users', require('./routes/user.routes'))

router.use('/clubs', require('./routes/club.routes'))

router.use('/time-zone', require('./routes/timezone.routes'))

router.use('/platforms', require('./routes/platform.routes'))

router.use('/notifications', require('./routes/notification.routes'))

router.use('/ideas', require('./routes/ideas.routes'))

router.use('/roles', require('./routes/role.routes'))

router.use('/permissions', require('./routes/permission.routes'))

router.use('/role-permissions', require('./routes/rolePermission.routes'))

router.use('/feedback', require('./routes/feedback.routes'))

router.use('/channels', require('./routes/channel.routes'))

router.use('/template', require('./routes/formTemplate.routes'))

router.use('/posts', require('./routes/post.routes'))



//router for youtube 
router.use('/youtube',require('./routes/youtube_integration.routes'))



module.exports = router;