import { useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { HeartIcon, MessageCircleIcon, LoaderCircle, SendIcon, Trash2Icon } from "lucide-react";
import toast from "react-hot-toast";

import Avatar from "./Avatar";
import { addPostComment, deletePost, deletePostComment, togglePostLike } from "../lib/api";
import { timeAgo } from "../lib/time";

export default function PostCard({ post, authUser }) {
  const queryClient = useQueryClient();
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");

  const invalidatePosts = () => queryClient.invalidateQueries({ queryKey: ["posts"] });

  const { mutate: removePost } = useMutation({
    mutationFn: deletePost,
    onSuccess: () => {
      invalidatePosts();
      toast.success("Post deleted");
    },
    onError: (error) => toast.error(error.response?.data?.message || "Could not delete post"),
  });

  const { mutate: toggleLike, isPending: isLiking } = useMutation({
    mutationFn: () => togglePostLike(post._id),
    onSuccess: invalidatePosts,
    onError: (error) => toast.error(error.response?.data?.message || "Could not update like"),
  });

  const { mutate: submitComment, isPending: isCommenting } = useMutation({
    mutationFn: (text) => addPostComment(post._id, text),
    onSuccess: () => {
      setCommentText("");
      invalidatePosts();
    },
    onError: (error) => toast.error(error.response?.data?.message || "Could not add comment"),
  });

  const { mutate: removeComment } = useMutation({
    mutationFn: (commentId) => deletePostComment(post._id, commentId),
    onSuccess: invalidatePosts,
    onError: (error) => toast.error(error.response?.data?.message || "Could not delete comment"),
  });

  function handleCommentSubmit(e) {
    e.preventDefault();
    if (!commentText.trim()) return;
    submitComment(commentText.trim());
  }

  const comments = post.comments || [];

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="surface-card p-4 sm:p-5"
    >
      <div className="flex items-start gap-3">
        <Link to={`/profile/${post.author?._id}`} className="shrink-0">
          <Avatar src={post.author?.profilePic} name={post.author?.fullName} sizeClass="w-10" />
        </Link>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <Link
              to={`/profile/${post.author?._id}`}
              className="font-semibold text-sm hover:text-primary transition-colors truncate"
            >
              {post.author?.fullName}
            </Link>
            {post.author?._id === authUser?._id && (
              <button
                type="button"
                onClick={() => removePost(post._id)}
                aria-label="Delete post"
                className="text-base-content/35 hover:text-error transition-colors shrink-0"
              >
                <Trash2Icon className="size-4" />
              </button>
            )}
          </div>
          <p className="text-xs text-base-content/45">{timeAgo(post.createdAt)}</p>

          {post.text && <p className="text-sm leading-relaxed mt-2 whitespace-pre-wrap">{post.text}</p>}
        </div>
      </div>

      {post.image && (
        <img
          src={post.image}
          alt="Post attachment"
          className="w-full max-h-96 object-cover rounded-xl mt-3 border border-base-content/[0.06]"
        />
      )}

      <div className="flex items-center gap-4 mt-3 pt-3 border-t border-base-content/[0.06]">
        <button
          type="button"
          onClick={() => toggleLike()}
          disabled={isLiking}
          className={`flex items-center gap-1.5 text-sm font-medium transition-colors ${
            post.likedByMe ? "text-error" : "text-base-content/55 hover:text-error"
          }`}
        >
          <HeartIcon className="size-[18px]" fill={post.likedByMe ? "currentColor" : "none"} />
          {post.likesCount > 0 ? post.likesCount : "Like"}
        </button>

        <button
          type="button"
          onClick={() => setShowComments((v) => !v)}
          className="flex items-center gap-1.5 text-sm font-medium text-base-content/55 hover:text-primary transition-colors"
        >
          <MessageCircleIcon className="size-[18px]" />
          {comments.length > 0 ? comments.length : "Comment"}
        </button>
      </div>

      {showComments && (
        <div className="mt-3 pt-3 border-t border-base-content/[0.06] space-y-3">
          {comments.map((comment) => (
            <div key={comment._id} className="flex items-start gap-2.5">
              <Link to={`/profile/${comment.author?._id}`} className="shrink-0">
                <Avatar src={comment.author?.profilePic} name={comment.author?.fullName} sizeClass="w-8" />
              </Link>
              <div className="flex-1 min-w-0 bg-base-200/60 rounded-2xl px-3 py-2">
                <div className="flex items-center justify-between gap-2">
                  <Link
                    to={`/profile/${comment.author?._id}`}
                    className="font-semibold text-xs hover:text-primary transition-colors truncate"
                  >
                    {comment.author?.fullName}
                  </Link>
                  {comment.author?._id === authUser?._id && (
                    <button
                      type="button"
                      onClick={() => removeComment(comment._id)}
                      aria-label="Delete comment"
                      className="text-base-content/30 hover:text-error transition-colors shrink-0"
                    >
                      <Trash2Icon className="size-3" />
                    </button>
                  )}
                </div>
                <p className="text-sm break-words">{comment.text}</p>
                <p className="text-[10px] text-base-content/40 mt-0.5">{timeAgo(comment.createdAt)}</p>
              </div>
            </div>
          ))}

          <form onSubmit={handleCommentSubmit} className="flex items-center gap-2">
            <Avatar src={authUser?.profilePic} name={authUser?.fullName} sizeClass="w-8" />
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Write a comment..."
              maxLength={500}
              className="input input-bordered input-sm flex-1 rounded-full focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
            <button
              type="submit"
              disabled={isCommenting || !commentText.trim()}
              aria-label="Send comment"
              className="btn btn-primary btn-sm btn-circle shrink-0"
            >
              {isCommenting ? <LoaderCircle className="size-4 animate-spin" /> : <SendIcon className="size-3.5" />}
            </button>
          </form>
        </div>
      )}
    </motion.article>
  );
}
