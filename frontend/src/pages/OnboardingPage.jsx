import { useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { ShuffleIcon, MapPinIcon, LoaderCircle, UploadIcon } from "lucide-react";
import { motion } from "framer-motion";

import Logo from "../components/Logo";
import Avatar from "../components/Avatar";
import { completeOnboarding } from "../lib/api";
import { fileToAvatarDataUrl } from "../lib/image";
import { LANGUAGES } from "../constants";

export default function OnboardingPage({ authUser }) {
  const queryClient = useQueryClient();
  const fileInputRef = useRef(null);
  const [isUploading, setIsUploading] = useState(false);
  const [formState, setFormState] = useState({
    fullName: authUser?.fullName || "",
    bio: authUser?.bio || "",
    nativeLanguage: authUser?.nativeLanguage || "",
    location: authUser?.location || "",
    profilePic: authUser?.profilePic || "",
  });

  const { mutate, isPending } = useMutation({
    mutationFn: completeOnboarding,
    onSuccess: (data) => {
      toast.success("Profile set up successfully!");
      queryClient.setQueryData(["authUser"], (old) => (old ? { ...old, user: data.user } : old));
      queryClient.invalidateQueries({ queryKey: ["authUser"] });
    },
    onError: (error) => toast.error(error.response?.data?.message || "Something went wrong"),
  });

  function handleSubmit(e) {
    e.preventDefault();
    mutate(formState);
  }

  function handleRandomAvatar() {
    const idx = Math.floor(Math.random() * 100) + 1;
    setFormState((prev) => ({ ...prev, profilePic: `https://avatar.iran.liara.run/public/${idx}.png` }));
    toast.success("New avatar generated!");
  }

  async function handleFileSelect(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setIsUploading(true);
    try {
      const dataUrl = await fileToAvatarDataUrl(file);
      setFormState((prev) => ({ ...prev, profilePic: dataUrl }));
      toast.success("Photo added!");
    } catch (err) {
      toast.error(err.message || "Could not process that image");
    } finally {
      setIsUploading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 py-10 bg-mesh">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="surface-card w-full max-w-3xl p-6 sm:p-10"
      >
        <div className="flex flex-col items-center mb-8 gap-4">
          <Logo />
          <div className="text-center">
            <h1 className="text-2xl font-bold tracking-tight">Complete Your Profile</h1>
            <p className="text-sm text-base-content/60 mt-1">
              Tell us a little about yourself to get matched with the right partners
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="flex flex-col items-center gap-4">
            <div className="relative">
              <Avatar
                src={formState.profilePic}
                name={formState.fullName}
                sizeClass="w-28"
                ringClass="ring-4 ring-primary/15"
                textClass="text-3xl"
              />
              {isUploading && (
                <div className="absolute inset-0 flex items-center justify-center rounded-full bg-black/40">
                  <LoaderCircle className="size-6 text-white animate-spin" />
                </div>
              )}
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileSelect}
            />

            <div className="flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
                className="btn btn-sm btn-primary rounded-full gap-2 normal-case font-semibold"
              >
                <UploadIcon className="size-4" />
                Upload Photo
              </button>
              <button
                type="button"
                onClick={handleRandomAvatar}
                disabled={isUploading}
                className="btn btn-sm btn-outline rounded-full gap-2 normal-case font-semibold"
              >
                <ShuffleIcon className="size-4" />
                Random Avatar
              </button>
            </div>
            <p className="text-xs text-base-content/45">JPG or PNG, up to 8MB</p>
          </div>

          <div className="form-control w-full">
            <label className="label pb-1.5">
              <span className="label-text font-medium">Full Name</span>
            </label>
            <input
              type="text"
              className="input input-bordered w-full rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40"
              value={formState.fullName}
              onChange={(e) => setFormState({ ...formState, fullName: e.target.value })}
              required
            />
          </div>

          <div className="form-control w-full">
            <label className="label pb-1.5">
              <span className="label-text font-medium">Bio</span>
            </label>
            <textarea
              className="textarea textarea-bordered w-full h-24 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40"
              placeholder="Tell others a bit about yourself"
              value={formState.bio}
              onChange={(e) => setFormState({ ...formState, bio: e.target.value })}
              required
            />
          </div>

          <div className="form-control">
            <label className="label pb-1.5">
              <span className="label-text font-medium">Language</span>
            </label>
            <select
              className="select select-bordered w-full rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40"
              value={formState.nativeLanguage}
              onChange={(e) => setFormState({ ...formState, nativeLanguage: e.target.value })}
              required
            >
              <option value="">Select your language</option>
              {LANGUAGES.map((lang) => (
                <option key={`native-${lang}`} value={lang.toLowerCase()}>
                  {lang}
                </option>
              ))}
            </select>
          </div>

          <div className="form-control w-full">
            <label className="label pb-1.5">
              <span className="label-text font-medium">Location</span>
            </label>
            <div className="relative">
              <MapPinIcon className="absolute top-1/2 left-3.5 -translate-y-1/2 size-5 text-base-content/40" />
              <input
                type="text"
                className="input input-bordered w-full pl-11 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40"
                placeholder="City, Country"
                value={formState.location}
                onChange={(e) => setFormState({ ...formState, location: e.target.value })}
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary w-full rounded-xl normal-case font-semibold text-base shadow-glow transition-transform duration-200 hover:scale-[1.01] active:scale-[0.99]"
            disabled={isPending || isUploading}
          >
            {isPending ? (
              <>
                <LoaderCircle className="animate-spin size-5 mr-2" />
                Saving...
              </>
            ) : (
              "Complete Onboarding"
            )}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
