import { z } from "zod";

const mongoId = z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid id");

// A profile picture is either empty, a normal http(s) URL, or a base64
// data URL uploaded from the device. The frontend compresses uploads to
// roughly tens of KB before sending them, but that's a client-side
// courtesy, not a guarantee — anyone could call this API directly. This
// cap (~1.46MB decoded) is comfortably above anything our own client ever
// produces, while still keeping a single user document well clear of
// MongoDB's 16MB document size limit.
const MAX_PROFILE_PIC_LENGTH = 2_000_000;

const profilePicSchema = z
  .string()
  .max(MAX_PROFILE_PIC_LENGTH, "Image is too large")
  .refine(
    (val) => val === "" || val.startsWith("http://") || val.startsWith("https://") || val.startsWith("data:image/"),
    "profilePic must be a valid image URL or upload"
  )
  .optional();

export const signupSchema = z.object({
  fullName: z.string().trim().min(1, "Full name is required").max(100),
  email: z.string().trim().toLowerCase().email("Please provide a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters").max(128),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Please provide a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export const onboardingSchema = z.object({
  fullName: z.string().trim().min(1, "Full name is required").max(100),
  bio: z.string().trim().min(1, "Bio is required").max(500),
  nativeLanguage: z.string().trim().min(1, "Language is required").max(50),
  location: z.string().trim().min(1, "Location is required").max(200),
  profilePic: profilePicSchema,
});

export const updateProfileSchema = onboardingSchema;

export const mongoIdParamSchema = z.object({
  id: mongoId,
});
