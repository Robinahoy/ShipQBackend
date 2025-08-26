const express= require('express')
const router = express.Router()

const postsController = require('../controller/posts.controller')

router.get('/', postsController.getAllPosts);

router.get('/club/:clubId', postsController.getPostsByClub);

router.get('/user/:userId', postsController.getPostsByUser);

router.get('/:postId', postsController.getPostById);

router.post('/', postsController.createPost);

router.patch('/:postId', postsController.updatePost);

module.exports = router;
