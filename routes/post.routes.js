const express= require('express')
const router = express.Router()
const multer = require('multer');
const upload = multer({ dest: 'uploads/' }); // temp storage folder

const postsController = require('../controller/posts.controller')

router.get('/', postsController.getAllPosts);

router.get('/club/:clubId', postsController.getPostsByClub);

router.get('/user/:userId', postsController.getPostsByUser);

router.get('/:postId', postsController.getPostById);

router.post('/', upload.single('video'), postsController.createPost);

router.patch('/:postId', postsController.updatePost);

router.delete('/comment/:commentId', postsController.deleteComment);

module.exports = router;
