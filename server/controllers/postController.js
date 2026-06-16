const Post = require('../models/Post');

// ==========================================
// 1. CREATE A NEW POST
// ==========================================
const createPost = async (req, res) => {
    try {
        const { content, image } = req.body;

        if (!content) {
            return res.status(400).json({ message: 'Post content cannot be empty' });
        }

        const newPost = await Post.create({
            user: req.user._id,
            content,
            image
        });

        res.status(201).json(newPost);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ==========================================
// 2. GET ALL POSTS (FEED)
// ==========================================
const getAllPosts = async (req, res) => {
    try {
        const posts = await Post.find()
            .populate('user', 'name email')
            .sort({ createdAt: -1 });

        res.status(200).json(posts);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ==========================================
// 3. LIKE / UNLIKE A POST
// ==========================================
const likePost = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);

        if (!post) {
            return res.status(404).json({ message: 'Post not found' });
        }

        const isLiked = post.likes.includes(req.user._id);

        if (isLiked) {
            post.likes = post.likes.filter((userId) => userId.toString() !== req.user._id.toString());
            await post.save();
            return res.status(200).json({ message: 'Post unliked successfully', likes: post.likes });
        } else {
            post.likes.push(req.user._id);
            await post.save();
            return res.status(200).json({ message: 'Post liked successfully', likes: post.likes });
        }

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ==========================================
// 4. ADD A COMMENT TO A POST
// ==========================================
const addComment = async (req, res) => {
    try {
        const { text } = req.body;
        const post = await Post.findById(req.params.id);

        if (!text) {
            return res.status(400).json({ message: 'Comment text is required' });
        }

        if (!post) {
            return res.status(404).json({ message: 'Post not found' });
        }

        const newComment = {
            user: req.user._id,
            name: req.user.name,
            text: text
        };

        post.comments.push(newComment);
        await post.save();

        res.status(201).json({ message: 'Comment added successfully', comments: post.comments });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ==========================================
// 5. DELETE A POST (NEW)
// ==========================================
const deletePost = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);

        if (!post) {
            return res.status(404).json({ message: 'Post not found' });
        }

        // Security Check: Kya delete karne wala post ka malik hai?
        if (post.user.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'User not authorized to delete this post' });
        }

        await post.deleteOne();
        res.status(200).json({ message: 'Post removed successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ==========================================
// 6. DELETE A COMMENT (NEW)
// ==========================================
const deleteComment = async (req, res) => {
    try {
        const post = await Post.findById(req.params.postId);

        if (!post) {
            return res.status(404).json({ message: 'Post not found' });
        }

        // Comment dhoondna array mein se
        const comment = post.comments.find(c => c._id.toString() === req.params.commentId);

        if (!comment) {
            return res.status(404).json({ message: 'Comment does not exist' });
        }

        // Security Check: Kya delete karne wala comment ka malik hai?
        if (comment.user.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'User not authorized to delete this comment' });
        }

        // Comment ko array se bahar nikalna
        post.comments = post.comments.filter(c => c._id.toString() !== req.params.commentId);
        await post.save();

        res.status(200).json({ message: 'Comment deleted successfully', comments: post.comments });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { createPost, getAllPosts, likePost, addComment, deletePost, deleteComment };