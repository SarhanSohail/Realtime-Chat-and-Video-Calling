import { Link } from "react-router-dom";
import { MapPinIcon, PencilIcon } from "lucide-react";
import { motion } from "framer-motion";

import Layout from "../components/Layout";
import LanguageFlag from "../components/LanguageFlag";
import Avatar from "../components/Avatar";
import { capitalize } from "../constants";

export default function ProfilePage({ authUser }) {
  return (
    <Layout authUser={authUser}>
      <div className="p-4 sm:p-6 lg:p-8 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="surface-card p-6 sm:p-8"
        >
          <div className="flex flex-col sm:flex-row sm:items-center gap-5">
            <div className="mx-auto sm:mx-0">
              <Avatar src={authUser?.profilePic} name={authUser?.fullName} sizeClass="w-24" ringClass="ring-4 ring-primary/15" textClass="text-2xl" />
            </div>
            <div className="text-center sm:text-left flex-1">
              <h1 className="text-2xl font-extrabold tracking-tight">{authUser?.fullName}</h1>
              {authUser?.location && (
                <p className="flex items-center justify-center sm:justify-start gap-1.5 text-sm text-base-content/55 mt-1">
                  <MapPinIcon className="size-3.5" />
                  {authUser.location}
                </p>
              )}
            </div>
            <Link
              to="/profile/edit"
              className="btn btn-outline btn-sm rounded-full gap-2 normal-case font-semibold mx-auto sm:mx-0"
            >
              <PencilIcon className="size-4" />
              Edit Profile
            </Link>
          </div>

          <div className="divider my-6" />

          <div className="space-y-6">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wide text-base-content/40 mb-2">
                About
              </h3>
              <p className="text-sm leading-relaxed">{authUser?.bio || "No bio added yet."}</p>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wide text-base-content/40 mb-2">
                Language
              </h3>
              <span className="badge badge-secondary badge-outline text-xs font-medium py-2.5">
                <LanguageFlag language={authUser?.nativeLanguage} />
                {capitalize(authUser?.nativeLanguage)}
              </span>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wide text-base-content/40 mb-2">
                Email
              </h3>
              <p className="text-sm">{authUser?.email}</p>
            </div>
          </div>
        </motion.div>
      </div>
    </Layout>
  );
}
