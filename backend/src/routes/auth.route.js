import express from "express";
import { login, logout, onboard, signup, updateProfile } from "../controllers/auth.controller.js";
import { protectRoute } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.js";
import { loginSchema, onboardingSchema, signupSchema, updateProfileSchema } from "../lib/validators.js";

const router = express.Router();

router.post("/signup", validate(signupSchema), signup);
router.post("/login", validate(loginSchema), login);
router.post("/logout", logout);

router.post("/onboarding", protectRoute, validate(onboardingSchema), onboard);
router.put("/profile", protectRoute, validate(updateProfileSchema), updateProfile);

router.get("/me", protectRoute, (req, res) => {
  res.status(200).json({ success: true, user: req.user });
});

export default router;
