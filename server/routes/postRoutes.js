const express = require('express');
const router = express.Router();
const { createPost, getAllPosts, likePost, addComment, deletePost, deleteComment } = require('../controllers/postController');
const { protect } = require('../middleware/authMiddleware');

// 1. Create Post
router.post('/', protect, createPost);

// 2. Get All Posts
router.get('/', getAllPosts);

// 3. Like/Unlike Post
router.put('/:id/like', protect, likePost);

// 4. Add Comment
router.post('/:id/comment', protect, addComment);

// 5. Delete Post (NEW)
router.delete('/:id', protect, deletePost);

// 6. Delete Comment (NEW)
router.delete('/:postId/comment/:commentId', protect, deleteComment);

module.exports = router;