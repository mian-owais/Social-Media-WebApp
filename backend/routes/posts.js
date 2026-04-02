const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Post = require('../models/Post');
const User = require('../models/User');
const Comment = require('../models/Comment');

// Create post
router.post('/', auth, async (req, res) => {
  try {
    const { caption, image } = req.body;

    if (!caption || !image) {
      return res.status(400).json({ message: 'Caption and image are required' });
    }

    const post = new Post({
      caption,
      image,
      author: req.userId,
    });

    await post.save();
    await post.populate('author', '-password');

    // Add post to user's posts
    await User.findByIdAndUpdate(req.userId, { $push: { posts: post._id } });

    res.json(post);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get all posts (feed)
router.get('/feed', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    const followingIds = [...user.following, req.userId];

    const posts = await Post.find({ author: { $in: followingIds } })
      .populate('author', '-password')
      .populate('comments')
      .sort({ createdAt: -1 })
      .limit(50);

    res.json(posts);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get post by ID
router.get('/:postId', async (req, res) => {
  try {
    const post = await Post.findById(req.params.postId)
      .populate('author', '-password')
      .populate({ path: 'comments', populate: { path: 'author', select: '-password' } });

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    res.json(post);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get user posts
router.get('/user/:userId', async (req, res) => {
  try {
    const posts = await Post.find({ author: req.params.userId })
      .populate('author', '-password')
      .populate('comments')
      .sort({ createdAt: -1 });

    res.json(posts);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Like post
router.post('/:postId/like', auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.postId);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    if (post.likes.includes(req.userId)) {
      return res.status(400).json({ message: 'Already liked this post' });
    }

    post.likes.push(req.userId);
    post.likeCount = post.likes.length;
    await post.save();

    res.json({ message: 'Post liked', likeCount: post.likeCount });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Unlike post
router.post('/:postId/unlike', auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.postId);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    post.likes = post.likes.filter((id) => id.toString() !== req.userId);
    post.likeCount = post.likes.length;
    await post.save();

    res.json({ message: 'Post unliked', likeCount: post.likeCount });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Delete post
router.delete('/:postId', auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.postId);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    if (post.author.toString() !== req.userId) {
      return res.status(403).json({ message: 'Not authorized to delete this post' });
    }

    await Post.findByIdAndDelete(req.params.postId);
    await User.findByIdAndUpdate(req.userId, { $pull: { posts: req.params.postId } });

    res.json({ message: 'Post deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
