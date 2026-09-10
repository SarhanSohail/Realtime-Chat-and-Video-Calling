import { useRef, useState } from "react";
import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ImagePlusIcon, LoaderCircle, SendIcon, XIcon } from "lucide-react";
import { AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";

import Layout from "../components/Layout";
import Avatar from "../components/Avatar";
import PostCard from "../components/PostCard";
import { createPost, getFeedPosts } from "../lib/api";
import { fileToImageDataUrl } from "../lib/image";

export default function PostsPage({ authUser }) {
  const queryClient = useQueryClient();
  const fileInputRef = useRef(null);
  const [text, setText] = useState("");
  const [imagePreview, setImagePreview] = useState("");
  const [isProcessingImage, setIsProcessingImage] = useState(false);

  const {
    data,
    isLoading,
    isError,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: ["posts"],
    queryFn: ({ pageParam = 1 }) => getFeedPosts(pageParam),
    getNextPageParam: (lastPage) => (lastPage.hasMore ? lastPage.page + 1 : undefined),
    initialPageParam: 1,
  });

  const posts = data?.pages.flatMap((p) => p.posts) || [];

  const { mutate: submitPost, isPending: isPosting } = useMutation({
    mutationFn: createPost,
    onSuccess: () => {
      setText("");
      setImagePreview("");
      queryClient.invalidateQueries({ queryKey: ["posts"] });
      toast.success("Post published!");
    },
    onError: (error) => toast.error(error.response?.data?.message || "Could not publish post"),
  });

  async function handleImageSelect(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setIsProcessingImage(true);
    try {
      const dataUrl = await fileToImageDataUrl(file, { maxDimension: 1080, quality: 0.8 });
      setImagePreview(dataUrl);
    } catch (err) {
      toast.error(err.message || "Could not use that image");
    } finally {
      setIsProcessingImage(false);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!text.trim() && !imagePreview) {
      toast.error("Write something or add an image first");
      return;
    }
    submitPost({ text: text.trim(), image: imagePreview });
  }

  return (
    <Layout authUser={authUser}>
      <div className="p-4 sm:p-6 lg:p-8 max-w-2xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Posts</h1>
          <p className="text-base-content/55 text-sm mt-1">Share something with everyone on Talkly</p>
        </div>

        <form onSubmit={handleSubmit} className="surface-card p-4 sm:p-5 space-y-3">
          <div className="flex gap-3">
            <div className="shrink-0">
              <Avatar src={authUser?.profilePic} name={authUser?.fullName} sizeClass="w-10" />
            </div>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="What's on your mind?"
              rows={3}
              maxLength={2000}
              className="textarea textarea-bordered w-full rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40 resize-none"
            />
          </div>

          {imagePreview && (
            <div className="relative rounded-xl overflow-hidden border border-base-content/[0.08]">
              <img src={imagePreview} alt="Post preview" className="w-full max-h-72 object-cover" />
              <button
                type="button"
                onClick={() => setImagePreview("")}
                aria-label="Remove image"
                className="absolute top-2 right-2 btn btn-circle btn-sm bg-black/60 border-none hover:bg-black/80 text-white"
              >
                <XIcon className="size-4" />
              </button>
            </div>
          )}

          <div className="flex items-center justify-between">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleImageSelect}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isProcessingImage}
              className="btn btn-ghost btn-sm rounded-full gap-2 normal-case font-semibold"
            >
              {isProcessingImage ? (
                <LoaderCircle className="size-4 animate-spin" />
              ) : (
                <ImagePlusIcon className="size-4" />
              )}
              Photo
            </button>

            <button
              type="submit"
              disabled={isPosting || (!text.trim() && !imagePreview)}
              className="btn btn-primary btn-sm rounded-full gap-2 normal-case font-semibold shadow-glow px-5"
            >
              {isPosting ? <LoaderCircle className="size-4 animate-spin" /> : <SendIcon className="size-4" />}
              Post
            </button>
          </div>
        </form>

        {isLoading ? (
          <div className="flex justify-center py-14">
            <span className="loading loading-spinner loading-lg text-primary" />
          </div>
        ) : isError ? (
          <div className="surface-card p-10 text-center">
            <h3 className="font-semibold text-lg mb-1.5">Couldn't load posts</h3>
            <p className="text-base-content/60">Check your connection and try again.</p>
          </div>
        ) : posts.length === 0 ? (
          <div className="surface-card p-10 text-center">
            <h3 className="font-semibold text-lg mb-1.5">No posts yet</h3>
            <p className="text-base-content/60">Be the first to share something!</p>
          </div>
        ) : (
          <div className="space-y-4">
            <AnimatePresence initial={false}>
              {posts.map((post) => (
                <PostCard key={post._id} post={post} authUser={authUser} />
              ))}
            </AnimatePresence>

            {hasNextPage && (
              <div className="flex justify-center pt-2">
                <button
                  onClick={() => fetchNextPage()}
                  disabled={isFetchingNextPage}
                  className="btn btn-outline btn-sm rounded-full normal-case font-semibold"
                >
                  {isFetchingNextPage ? <LoaderCircle className="size-4 animate-spin" /> : "Load more"}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
}
