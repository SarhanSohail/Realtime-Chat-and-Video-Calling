import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { MapPinIcon, MessageSquareText, PencilIcon, ArrowLeftIcon, UserXIcon } from "lucide-react";
import { motion } from "framer-motion";

import Layout from "../components/Layout";
import LanguageFlag from "../components/LanguageFlag";
import Avatar from "../components/Avatar";
import { capitalize } from "../constants";
import { getUserProfile } from "../lib/api";

export default function ProfilePage({ authUser }) {
  const { id } = useParams();
  const isOwnProfile = !id || id === authUser?._id;

  const { data: fetchedUser, isLoading, isError } = useQuery({
    queryKey: ["userProfile", id],
    queryFn: () => getUserProfile(id),
    enabled: !isOwnProfile && Boolean(id),
  });

  const user = isOwnProfile ? authUser : fetchedUser;

  if (!isOwnProfile && isLoading) {
    return (
      <Layout authUser={authUser}>
        <div className="p-4 sm:p-6 lg:p-8 max-w-2xl mx-auto flex justify-center py-14">
          <span className="loading loading-spinner loading-lg text-primary" />
        </div>
      </Layout>
    );
  }

  if (!isOwnProfile && (isError || !user)) {
    return (
      <Layout authUser={authUser}>
        <div className="p-4 sm:p-6 lg:p-8 max-w-2xl mx-auto">
          <div className="surface-card p-12 text-center">
            <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl bg-error/10 text-error">
              <UserXIcon className="size-7" strokeWidth={1.8} />
            </div>
            <h3 className="font-semibold text-lg mb-1.5">Profile not found</h3>
            <p className="text-base-content/60 mb-5">This person's profile isn't available.</p>
            <Link to="/friends" className="btn btn-primary btn-sm rounded-full normal-case font-semibold">
              Back to Friends
            </Link>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout authUser={authUser}>
      <div className="p-4 sm:p-6 lg:p-8 max-w-2xl mx-auto">
        {!isOwnProfile && (
          <Link
            to="/friends"
            className="btn btn-ghost btn-sm rounded-full gap-2 normal-case font-semibold mb-4"
          >
            <ArrowLeftIcon className="size-4" />
            Back
          </Link>
        )}

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="surface-card p-6 sm:p-8"
        >
          <div className="flex flex-col sm:flex-row sm:items-center gap-5">
            <div className="mx-auto sm:mx-0">
              <Avatar
                src={user?.profilePic}
                name={user?.fullName}
                sizeClass="w-24"
                ringClass="ring-4 ring-primary/15"
                textClass="text-2xl"
              />
            </div>
            <div className="text-center sm:text-left flex-1">
              <h1 className="text-2xl font-extrabold tracking-tight">{user?.fullName}</h1>
              {user?.location && (
                <p className="flex items-center justify-center sm:justify-start gap-1.5 text-sm text-base-content/55 mt-1">
                  <MapPinIcon className="size-3.5" />
                  {user.location}
                </p>
              )}
            </div>

            {isOwnProfile ? (
              <Link
                to="/profile/edit"
                className="btn btn-outline btn-sm rounded-full gap-2 normal-case font-semibold mx-auto sm:mx-0"
              >
                <PencilIcon className="size-4" />
                Edit Profile
              </Link>
            ) : (
              <Link
                to={`/chat/${user._id}`}
                className="btn btn-primary btn-sm rounded-full gap-2 normal-case font-semibold mx-auto sm:mx-0 shadow-glow"
              >
                <MessageSquareText className="size-4" />
                Message
              </Link>
            )}
          </div>

          <div className="divider my-6" />

          <div className="space-y-6">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wide text-base-content/40 mb-2">
                About
              </h3>
              <p className="text-sm leading-relaxed">{user?.bio || "No bio added yet."}</p>
            </div>

            {user?.nativeLanguage && (
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wide text-base-content/40 mb-2">
                  Language
                </h3>
                <span className="badge badge-secondary badge-outline text-xs font-medium py-2.5">
                  <LanguageFlag language={user.nativeLanguage} />
                  {capitalize(user.nativeLanguage)}
                </span>
              </div>
            )}

            {isOwnProfile && (
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wide text-base-content/40 mb-2">
                  Email
                </h3>
                <p className="text-sm">{user?.email}</p>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </Layout>
  );
}
