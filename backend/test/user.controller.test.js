import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("../src/models/User.js", () => ({
  default: {
    find: vi.fn(),
    findById: vi.fn(),
    findByIdAndUpdate: vi.fn(),
  },
}));

vi.mock("../src/models/FriendRequest.js", () => ({
  default: {
    findOne: vi.fn(),
    findById: vi.fn(),
    find: vi.fn(),
    create: vi.fn(),
  },
}));

import User from "../src/models/User.js";
import FriendRequest from "../src/models/FriendRequest.js";
import {
  acceptFriendRequest,
  getRecommendedUsers,
  getUserProfile,
  sendFriendRequest,
} from "../src/controllers/user.controller.js";

function mockRes() {
  const res = {};
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res;
}

function idLike(value) {
  return { toString: () => value };
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("sendFriendRequest", () => {
  it("rejects sending a request to yourself", async () => {
    const req = { user: { _id: idLike("u1") }, params: { id: "u1" } };
    const res = mockRes();

    await sendFriendRequest(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ message: expect.stringContaining("yourself") })
    );
    expect(FriendRequest.create).not.toHaveBeenCalled();
  });

  it("returns 404 when the recipient doesn't exist", async () => {
    User.findById.mockResolvedValueOnce(null);
    const req = { user: { _id: idLike("u1") }, params: { id: "u2" } };
    const res = mockRes();

    await sendFriendRequest(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
  });

  it("rejects when the two users are already friends", async () => {
    User.findById.mockResolvedValueOnce({ friends: { includes: () => true } });
    const req = { user: { _id: idLike("u1") }, params: { id: "u2" } };
    const res = mockRes();

    await sendFriendRequest(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ message: expect.stringContaining("already friends") })
    );
  });

  it("rejects a duplicate request in either direction", async () => {
    User.findById.mockResolvedValueOnce({ friends: { includes: () => false } });
    FriendRequest.findOne.mockResolvedValueOnce({ _id: "existing-request" });
    const req = { user: { _id: idLike("u1") }, params: { id: "u2" } };
    const res = mockRes();

    await sendFriendRequest(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ message: expect.stringContaining("already exists") })
    );
    expect(FriendRequest.create).not.toHaveBeenCalled();
  });

  it("creates the request once every check passes", async () => {
    User.findById.mockResolvedValueOnce({ friends: { includes: () => false } });
    FriendRequest.findOne.mockResolvedValueOnce(null);
    FriendRequest.create.mockResolvedValueOnce({ _id: "new-request" });
    const req = { user: { _id: idLike("u1") }, params: { id: "u2" } };
    const res = mockRes();

    await sendFriendRequest(req, res);

    expect(FriendRequest.create).toHaveBeenCalledWith({ sender: req.user._id, recipient: "u2" });
    expect(res.status).toHaveBeenCalledWith(201);
  });
});

describe("acceptFriendRequest", () => {
  it("returns 404 when the request doesn't exist", async () => {
    FriendRequest.findById.mockResolvedValueOnce(null);
    const req = { params: { id: "r1" }, user: { _id: idLike("u1") } };
    const res = mockRes();

    await acceptFriendRequest(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
  });

  it("returns 403 when the current user isn't the request's recipient", async () => {
    FriendRequest.findById.mockResolvedValueOnce({ recipient: idLike("someone-else") });
    const req = { params: { id: "r1" }, user: { _id: idLike("u1") } };
    const res = mockRes();

    await acceptFriendRequest(req, res);

    expect(res.status).toHaveBeenCalledWith(403);
  });

  it("marks the request accepted and adds both users to each other's friends list", async () => {
    const save = vi.fn().mockResolvedValue();
    FriendRequest.findById.mockResolvedValueOnce({
      recipient: idLike("u1"),
      sender: "sender-id",
      status: "pending",
      save,
    });
    User.findByIdAndUpdate.mockResolvedValue({});

    const req = { params: { id: "r1" }, user: { _id: idLike("u1") } };
    const res = mockRes();

    await acceptFriendRequest(req, res);

    expect(save).toHaveBeenCalledOnce();
    expect(User.findByIdAndUpdate).toHaveBeenCalledTimes(2);
    expect(res.status).toHaveBeenCalledWith(200);
  });
});

describe("getRecommendedUsers", () => {
  it("excludes the current user and existing friends, and only returns onboarded users", async () => {
    const select = vi.fn().mockResolvedValueOnce([{ _id: "u3" }]);
    User.find.mockReturnValueOnce({ select });

    const req = { user: { _id: "u1", friends: ["u2"] } };
    const res = mockRes();

    await getRecommendedUsers(req, res);

    expect(User.find).toHaveBeenCalledWith({
      $and: [{ _id: { $ne: "u1" } }, { _id: { $nin: ["u2"] } }, { isOnboarded: true }],
    });
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith([{ _id: "u3" }]);
  });
});

describe("getUserProfile", () => {
  it("returns a public profile for an onboarded user", async () => {
    const select = vi.fn().mockResolvedValueOnce({
      _id: "u2",
      fullName: "Jane",
      isOnboarded: true,
    });
    User.findById.mockReturnValueOnce({ select });

    const req = { params: { id: "u2" } };
    const res = mockRes();

    await getUserProfile(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
  });

  it("returns 404 when the user doesn't exist", async () => {
    const select = vi.fn().mockResolvedValueOnce(null);
    User.findById.mockReturnValueOnce({ select });

    const req = { params: { id: "missing" } };
    const res = mockRes();

    await getUserProfile(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
  });

  it("returns 404 for a user who hasn't completed onboarding", async () => {
    const select = vi.fn().mockResolvedValueOnce({ _id: "u2", isOnboarded: false });
    User.findById.mockReturnValueOnce({ select });

    const req = { params: { id: "u2" } };
    const res = mockRes();

    await getUserProfile(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
  });
});
