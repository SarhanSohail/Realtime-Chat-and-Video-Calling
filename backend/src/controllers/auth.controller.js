import User from "../models/User.js";
import { upsertStreamUser } from "../config/stream.js";
import { signAndSetToken } from "../lib/jwt.js";
import { resolveAvatarUrl } from "../lib/avatarUrl.js";
import { logger } from "../lib/logger.js";

export async function signup(req, res) {
  const { fullName, email, password } = req.body;

  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ message: "An account with this email already exists" });
    }

    const randomAvatarIndex = Math.floor(Math.random() * 100) + 1;
    const randomAvatar = `https://avatar.iran.liara.run/public/${randomAvatarIndex}.png`;

    const newUser = await User.create({
      fullName,
      email,
      password,
      profilePic: randomAvatar,
    });

    try {
      await upsertStreamUser({
        id: newUser._id.toString(),
        name: newUser.fullName,
        image: resolveAvatarUrl(newUser.profilePic, newUser._id),
      });
    } catch (streamError) {
      logger.error("Stream user creation failed:", streamError.message);
    }

    signAndSetToken(res, newUser._id);

    res.status(201).json({ success: true, user: newUser });
  } catch (error) {
    logger.error("Error in signup controller:", error.message);
    res.status(500).json({ message: "Internal server error" });
  }
}

export async function login(req, res) {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select("+password");
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const isPasswordCorrect = await user.matchPassword(password);
    if (!isPasswordCorrect) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    signAndSetToken(res, user._id);

    user.password = undefined;
    res.status(200).json({ success: true, user });
  } catch (error) {
    logger.error("Error in login controller:", error.message);
    res.status(500).json({ message: "Internal server error" });
  }
}

export function logout(req, res) {
  res.clearCookie("jwt");
  res.status(200).json({ success: true, message: "Logged out successfully" });
}

export async function onboard(req, res) {
  try {
    const userId = req.user._id;
    const { fullName, bio, nativeLanguage, location, profilePic } = req.body;

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { fullName, bio, nativeLanguage, location, profilePic, isOnboarded: true },
      { new: true }
    );

    try {
      await upsertStreamUser({
        id: updatedUser._id.toString(),
        name: updatedUser.fullName,
        image: resolveAvatarUrl(updatedUser.profilePic, updatedUser._id),
      });
    } catch (streamError) {
      logger.error("Error updating Stream user during onboarding:", streamError.message);
    }

    res.status(200).json({ success: true, user: updatedUser });
  } catch (error) {
    logger.error("Error in onboard controller:", error.message);
    res.status(500).json({ message: "Internal server error" });
  }
}

export async function updateProfile(req, res) {
  try {
    const userId = req.user._id;
    const { fullName, bio, nativeLanguage, location, profilePic } = req.body;

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { fullName, bio, nativeLanguage, location, profilePic },
      { new: true }
    );

    try {
      await upsertStreamUser({
        id: updatedUser._id.toString(),
        name: updatedUser.fullName,
        image: resolveAvatarUrl(updatedUser.profilePic, updatedUser._id),
      });
    } catch (streamError) {
      logger.error("Error updating Stream user during profile update:", streamError.message);
    }

    res.status(200).json({ success: true, user: updatedUser });
  } catch (error) {
    logger.error("Error in updateProfile controller:", error.message);
    res.status(500).json({ message: "Internal server error" });
  }
}
