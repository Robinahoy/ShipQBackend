const express = require('express');
const router = express.Router();

//configure the routes here
router.use('/auth', require('./routes/auth.routes'))

router.use('/users', require('./routes/user.routes'))

router.use('/clubs', require('./routes/club.routes'))


module.exports = router;
