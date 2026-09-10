import express from "express";
import { protectRoute } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.js";
import { mongoIdParamSchema } from "../lib/validators.js";
import {
  acceptFriendRequest,
  getFriendRequests,
  getMyFriends,
  getOutgoingFriendRequests,
  getRecommendedUsers,
  getUserProfile,
  sendFriendRequest,
} from "../controllers/user.controller.js";

const router = express.Router();

router.use(protectRoute);

router.get("/", getRecommendedUsers);
router.get("/friends", getMyFriends);

router.post("/friend-request/:id", validate(mongoIdParamSchema, "params"), sendFriendRequest);
router.put("/friend-request/:id/accept", validate(mongoIdParamSchema, "params"), acceptFriendRequest);

router.get("/friend-requests", getFriendRequests);
router.get("/outgoing-friend-requests", getOutgoingFriendRequests);

router.get("/:id", validate(mongoIdParamSchema, "params"), getUserProfile);

export default router;
