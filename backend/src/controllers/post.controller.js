import Post from "../models/Post.js";
import { logger } from "../lib/logger.js";

const POSTS_PER_PAGE = 20;

/**
 * Shapes a populated Post document into the response the frontend expects:
 * a likesCount + likedByMe flag instead of the raw ObjectId array (which
 * would otherwise grow unboundedly in the payload for a popular post), and
 * comments with their author populated.
 */
function serializePost(post, currentUserId) {
  const plain = post.toObject ? post.toObject() : post;
  const likes = plain.likes || [];

  return {
    ...plain,
    likesCount: likes.length,
    likedByMe: currentUserId
      ? likes.some((id) => id.toString() === currentUserId.toString())
      : false,
    comments: (plain.comments || []).sort(
      (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
    ),
    likes: undefined,
  };
}

async function populatePost(query) {
  return query.populate("author", "fullName profilePic").populate("comments.author", "fullName profilePic");
}

export async function createPost(req, res) {
  try {
    const { text, image } = req.body;

    const post = await Post.create({
      author: req.user._id,
      text: text || "",
      image: image || "",
    });

    // A freshly created post has no comments yet, so only the author needs
    // populating here. Document.populate() (unlike Query.populate()) returns
    // a Promise rather than a chainable object, so this can't go through
    // the populatePost() helper below, which is written for Query objects.
    await post.populate("author", "fullName profilePic");

    res.status(201).json(serializePost(post, req.user._id));
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: error.message });
    }
    logger.error("Error in createPost:", error.message);
    res.status(500).json({ message: "Internal server error" });
  }
}

export async function getFeedPosts(req, res) {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);

    const posts = await populatePost(
      Post.find({})
        .sort({ createdAt: -1 })
        .skip((page - 1) * POSTS_PER_PAGE)
        .limit(POSTS_PER_PAGE)
    );

    res.status(200).json({
      posts: posts.map((post) => serializePost(post, req.user._id)),
      page,
      hasMore: posts.length === POSTS_PER_PAGE,
    });
  } catch (error) {
    logger.error("Error in getFeedPosts:", error.message);
    res.status(500).json({ message: "Internal server error" });
  }
}

export async function deletePost(req, res) {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    if (post.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "You can only delete your own posts" });
    }

    await post.deleteOne();

    res.status(200).json({ success: true });
  } catch (error) {
    logger.error("Error in deletePost:", error.message);
    res.status(500).json({ message: "Internal server error" });
  }
}

export async function toggleLike(req, res) {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    const userId = req.user._id.toString();
    const alreadyLiked = post.likes.some((id) => id.toString() === userId);

    if (alreadyLiked) {
      post.likes = post.likes.filter((id) => id.toString() !== userId);
    } else {
      post.likes.push(req.user._id);
    }

    await post.save();

    res.status(200).json({
      liked: !alreadyLiked,
      likesCount: post.likes.length,
    });
  } catch (error) {
    logger.error("Error in toggleLike:", error.message);
    res.status(500).json({ message: "Internal server error" });
  }
}

export async function addComment(req, res) {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    post.comments.push({ author: req.user._id, text: req.body.text });
    await post.save();

    const populated = await populatePost(Post.findById(post._id));

    res.status(201).json(serializePost(populated, req.user._id));
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: error.message });
    }
    logger.error("Error in addComment:", error.message);
    res.status(500).json({ message: "Internal server error" });
  }
}

export async function deleteComment(req, res) {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    const comment = post.comments.id(req.params.commentId);
    if (!comment) {
      return res.status(404).json({ message: "Comment not found" });
    }

    if (comment.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "You can only delete your own comments" });
    }

    comment.deleteOne();
    await post.save();

    const populated = await populatePost(Post.findById(post._id));

    res.status(200).json(serializePost(populated, req.user._id));
  } catch (error) {
    logger.error("Error in deleteComment:", error.message);
    res.status(500).json({ message: "Internal server error" });
  }
}
