import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("../src/models/Post.js", () => {
  const PostMock = vi.fn();
  PostMock.create = vi.fn();
  PostMock.find = vi.fn();
  PostMock.findById = vi.fn();
  return { default: PostMock };
});

import Post from "../src/models/Post.js";
import {
  addComment,
  createPost,
  deleteComment,
  deletePost,
  getFeedPosts,
  toggleLike,
} from "../src/controllers/post.controller.js";

function mockRes() {
  const res = {};
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res;
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("createPost", () => {
  it("creates and returns a populated post", async () => {
    const populate = vi.fn().mockResolvedValueOnce();
    Post.create.mockResolvedValueOnce({
      populate,
      toObject: () => ({ _id: "p1", text: "hello", author: { fullName: "Jane" }, likes: [], comments: [] }),
    });

    const req = { user: { _id: "u1" }, body: { text: "hello", image: "" } };
    const res = mockRes();

    await createPost(req, res);

    expect(Post.create).toHaveBeenCalledWith({ author: "u1", text: "hello", image: "" });
    expect(populate).toHaveBeenCalledWith("author", "fullName profilePic");
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ likesCount: 0, likedByMe: false, comments: [] })
    );
  });

  it("returns 400 on a validation error (e.g. empty post)", async () => {
    const err = new Error("A post needs text or an image");
    err.name = "ValidationError";
    Post.create.mockRejectedValueOnce(err);

    const req = { user: { _id: "u1" }, body: { text: "", image: "" } };
    const res = mockRes();

    await createPost(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
  });
});

describe("getFeedPosts", () => {
  it("returns paginated posts newest first, with likesCount/likedByMe/comments computed", async () => {
    const fakePost = {
      toObject: () => ({
        _id: "p1",
        likes: ["u1", "u2"],
        comments: [{ _id: "c1", text: "nice", createdAt: "2024-01-01" }],
      }),
    };
    const populateComments = vi.fn().mockResolvedValueOnce([fakePost]);
    const populateAuthor = vi.fn().mockReturnValueOnce({ populate: populateComments });
    const limit = vi.fn().mockReturnValueOnce({ populate: populateAuthor });
    const skip = vi.fn().mockReturnValueOnce({ limit });
    const sort = vi.fn().mockReturnValueOnce({ skip });
    Post.find.mockReturnValueOnce({ sort });

    const req = { query: {}, user: { _id: "u1" } };
    const res = mockRes();

    await getFeedPosts(req, res);

    expect(sort).toHaveBeenCalledWith({ createdAt: -1 });
    expect(res.status).toHaveBeenCalledWith(200);
    const jsonArg = res.json.mock.calls[0][0];
    expect(jsonArg.posts[0].likesCount).toBe(2);
    expect(jsonArg.posts[0].likedByMe).toBe(true);
    expect(jsonArg.posts[0].comments).toHaveLength(1);
  });
});

describe("deletePost", () => {
  it("returns 404 when the post doesn't exist", async () => {
    Post.findById.mockResolvedValueOnce(null);
    const req = { params: { id: "p1" }, user: { _id: "u1" } };
    const res = mockRes();

    await deletePost(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
  });

  it("returns 403 when the current user isn't the post's author", async () => {
    Post.findById.mockResolvedValueOnce({
      author: { toString: () => "someone-else" },
      deleteOne: vi.fn(),
    });
    const req = { params: { id: "p1" }, user: { _id: { toString: () => "u1" } } };
    const res = mockRes();

    await deletePost(req, res);

    expect(res.status).toHaveBeenCalledWith(403);
  });

  it("deletes the post when the current user is the author", async () => {
    const deleteOne = vi.fn().mockResolvedValue();
    Post.findById.mockResolvedValueOnce({
      author: { toString: () => "u1" },
      deleteOne,
    });
    const req = { params: { id: "p1" }, user: { _id: { toString: () => "u1" } } };
    const res = mockRes();

    await deletePost(req, res);

    expect(deleteOne).toHaveBeenCalledOnce();
    expect(res.status).toHaveBeenCalledWith(200);
  });
});

describe("toggleLike", () => {
  it("returns 404 when the post doesn't exist", async () => {
    Post.findById.mockResolvedValueOnce(null);
    const req = { params: { id: "p1" }, user: { _id: "u1" } };
    const res = mockRes();

    await toggleLike(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
  });

  it("adds the current user's like when not already liked", async () => {
    const save = vi.fn().mockResolvedValue();
    const likes = { some: vi.fn().mockReturnValueOnce(false), push: vi.fn(), length: 1 };
    Post.findById.mockResolvedValueOnce({ likes, save });

    const req = { params: { id: "p1" }, user: { _id: { toString: () => "u1" } } };
    const res = mockRes();

    await toggleLike(req, res);

    expect(likes.push).toHaveBeenCalledWith(req.user._id);
    expect(save).toHaveBeenCalledOnce();
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ liked: true }));
  });

  it("removes the current user's like when already liked", async () => {
    const save = vi.fn().mockResolvedValue();
    const existingLikes = [{ toString: () => "u1" }, { toString: () => "u2" }];
    existingLikes.some = Array.prototype.some.bind(existingLikes);
    existingLikes.filter = Array.prototype.filter.bind(existingLikes);
    Post.findById.mockResolvedValueOnce({ likes: existingLikes, save });

    const req = { params: { id: "p1" }, user: { _id: { toString: () => "u1" } } };
    const res = mockRes();

    await toggleLike(req, res);

    expect(save).toHaveBeenCalledOnce();
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ liked: false, likesCount: 1 }));
  });
});

describe("addComment", () => {
  it("returns 404 when the post doesn't exist", async () => {
    Post.findById.mockResolvedValueOnce(null);
    const req = { params: { id: "p1" }, user: { _id: "u1" }, body: { text: "hi" } };
    const res = mockRes();

    await addComment(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
  });

  it("pushes a comment and returns the updated, populated post", async () => {
    const save = vi.fn().mockResolvedValue();
    const comments = { push: vi.fn() };
    Post.findById.mockResolvedValueOnce({ _id: "p1", comments, save });

    const populateComments = vi.fn().mockResolvedValueOnce({
      toObject: () => ({ _id: "p1", likes: [], comments: [{ text: "hi" }] }),
    });
    const populateAuthor = vi.fn().mockReturnValueOnce({ populate: populateComments });
    Post.findById.mockReturnValueOnce({ populate: populateAuthor });

    const req = { params: { id: "p1" }, user: { _id: "u1" }, body: { text: "hi" } };
    const res = mockRes();

    await addComment(req, res);

    expect(comments.push).toHaveBeenCalledWith({ author: "u1", text: "hi" });
    expect(save).toHaveBeenCalledOnce();
    expect(res.status).toHaveBeenCalledWith(201);
  });
});

describe("deleteComment", () => {
  it("returns 404 when the post doesn't exist", async () => {
    Post.findById.mockResolvedValueOnce(null);
    const req = { params: { id: "p1", commentId: "c1" }, user: { _id: "u1" } };
    const res = mockRes();

    await deleteComment(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
  });

  it("returns 404 when the comment doesn't exist on the post", async () => {
    const comments = { id: vi.fn().mockReturnValueOnce(null) };
    Post.findById.mockResolvedValueOnce({ comments });
    const req = { params: { id: "p1", commentId: "c1" }, user: { _id: "u1" } };
    const res = mockRes();

    await deleteComment(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
  });

  it("returns 403 when the current user isn't the comment's author", async () => {
    const comment = { author: { toString: () => "someone-else" }, deleteOne: vi.fn() };
    const comments = { id: vi.fn().mockReturnValueOnce(comment) };
    Post.findById.mockResolvedValueOnce({ comments });
    const req = { params: { id: "p1", commentId: "c1" }, user: { _id: { toString: () => "u1" } } };
    const res = mockRes();

    await deleteComment(req, res);

    expect(res.status).toHaveBeenCalledWith(403);
  });

  it("deletes the comment when the current user is its author", async () => {
    const comment = { author: { toString: () => "u1" }, deleteOne: vi.fn() };
    const comments = { id: vi.fn().mockReturnValueOnce(comment) };
    const save = vi.fn().mockResolvedValue();
    Post.findById.mockResolvedValueOnce({ comments, save });

    const populateComments = vi.fn().mockResolvedValueOnce({
      toObject: () => ({ _id: "p1", likes: [], comments: [] }),
    });
    const populateAuthor = vi.fn().mockReturnValueOnce({ populate: populateComments });
    Post.findById.mockReturnValueOnce({ populate: populateAuthor });

    const req = { params: { id: "p1", commentId: "c1" }, user: { _id: { toString: () => "u1" } } };
    const res = mockRes();

    await deleteComment(req, res);

    expect(comment.deleteOne).toHaveBeenCalledOnce();
    expect(save).toHaveBeenCalledOnce();
    expect(res.status).toHaveBeenCalledWith(200);
  });
});
