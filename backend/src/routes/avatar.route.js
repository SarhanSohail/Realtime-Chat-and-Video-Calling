import express from "express";
import { getAvatarImage } from "../controllers/avatar.controller.js";

const router = express.Router();

router.get("/:id", getAvatarImage);

export default router;
