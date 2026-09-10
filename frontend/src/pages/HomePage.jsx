import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { UsersIcon, MapPinIcon, CheckCircleIcon, SparklesIcon, SearchIcon } from "lucide-react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";

import Layout from "../components/Layout";
import FriendCard from "../components/FriendCard";
import NoFriendsFound from "../components/NoFriendsFound";
import LanguageFlag from "../components/LanguageFlag";
import CardSkeleton from "../components/CardSkeleton";
import Avatar from "../components/Avatar";
import { useUnreadCounts } from "../hooks/useUnreadCounts";
import { capitalize } from "../constants";
import {
  getMyFriends,
  getOutgoingFriendRequests,
  getRecommendedUsers,
  sendFriendRequest,
} from "../lib/api";

export default function HomePage({ authUser }) {
  const queryClient = useQueryClient();
  const [outgoingRequestIds, setOutgoingRequestIds] = useState(new Set());
  const [search, setSearch] = useState("");

  const { data: rawFriends, isLoading: loadingFriends } = useQuery({
    queryKey: ["friends"],
    queryFn: getMyFriends,
  });
  // Filter out stale friend refs (deleted accounts populate as null)
  const friends = useMemo(() => (rawFriends || []).filter(Boolean), [rawFriends]);

  const unreadCounts = useUnreadCounts(authUser);

  const { data: rawRecommended, isLoading: loadingUsers } = useQuery({
    queryKey: ["recommendedUsers"],
    queryFn: getRecommendedUsers,
  });
  const recommendedUsers = useMemo(() => (rawRecommended || []).filter(Boolean), [rawRecommended]);

  const { data: outgoingFriendRequests = [] } = useQuery({
    queryKey: ["outgoingFriendRequests"],
    queryFn: getOutgoingFriendRequests,
  });

  const { mutate: sendRequestMutation, isPending } = useMutation({
    mutationFn: sendFriendRequest,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["outgoingFriendRequests"] }),
    onError: (error) => toast.error(error.response?.data?.message || "Something went wrong"),
  });

  useEffect(() => {
    if (outgoingFriendRequests.length > 0) {
      setOutgoingRequestIds(
        new Set(
          outgoingFriendRequests
            .filter((req) => req?.recipient?._id)
            .map((req) => req.recipient._id)
        )
      );
    }
  }, [outgoingFriendRequests]);

  const filteredRecommended = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return recommendedUsers;
    return recommendedUsers.filter(
      (u) =>
        u.fullName?.toLowerCase().includes(q) ||
        u.nativeLanguage?.toLowerCase().includes(q) ||
        u.location?.toLowerCase().includes(q)
    );
  }, [recommendedUsers, search]);

  return (
    <Layout authUser={authUser}>
      <div className="p-4 sm:p-6 lg:p-8 space-y-10 max-w-6xl mx-auto">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Welcome back, {authUser?.fullName?.split(" ")[0]}
            </h1>
            <p className="text-base-content/55 text-sm mt-1">Pick up where you left off</p>
          </div>
          <Link to="/friends" className="btn btn-outline btn-sm rounded-full gap-2 normal-case font-semibold">
            <UsersIcon className="size-4" />
            View All
          </Link>
        </div>

        {loadingFriends ? (
          <CardSkeleton count={3} />
        ) : friends.length === 0 ? (
          <NoFriendsFound />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {friends.slice(0, 6).map((friend) => (
              <FriendCard key={friend._id} friend={friend} unreadCount={unreadCounts[friend._id]} />
            ))}
          </div>
        )}

        <section>
          <div className="mb-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="flex items-center justify-center size-9 rounded-xl bg-secondary/10 text-secondary shrink-0">
                <SparklesIcon className="size-[18px]" />
              </span>
              <div>
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Meet New People</h2>
                <p className="text-base-content/55 text-sm mt-0.5">
                  Discover people you might want to connect with
                </p>
              </div>
            </div>

            <label className="input input-bordered rounded-xl flex items-center gap-2 w-full sm:w-64 shrink-0">
              <SearchIcon className="size-4 text-base-content/40" />
              <input
                type="text"
                placeholder="Search"
                className="grow"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </label>
          </div>

          {loadingUsers ? (
            <CardSkeleton />
          ) : filteredRecommended.length === 0 ? (
            <div className="surface-card p-10 text-center">
              <h3 className="font-semibold text-lg mb-1.5">
                {search ? "No matches found" : "No recommendations right now"}
              </h3>
              <p className="text-base-content/60">
                {search
                  ? "Try a different name, language, or city."
                  : "Check back later for new people to connect with!"}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredRecommended.map((user, index) => {
                const hasSentRequest = outgoingRequestIds.has(user._id);

                return (
                  <motion.div
                    key={user._id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: Math.min(index, 6) * 0.04, ease: [0.22, 1, 0.36, 1] }}
                    className="surface-card surface-card-hover p-5 space-y-4"
                  >
                    <Link to={`/profile/${user._id}`} className="flex items-center gap-3 group">
                      <Avatar src={user.profilePic} name={user.fullName} sizeClass="w-16" />
                      <div>
                        <h3 className="font-semibold group-hover:text-primary transition-colors">
                          {user.fullName}
                        </h3>
                        {user.location && (
                          <div className="flex items-center text-xs text-base-content/55 mt-1">
                            <MapPinIcon className="size-3 mr-1" />
                            {user.location}
                          </div>
                        )}
                      </div>
                    </Link>

                    <div className="flex flex-wrap gap-1.5">
                      <span className="badge badge-secondary badge-outline text-xs font-medium py-2.5">
                        <LanguageFlag language={user.nativeLanguage} />
                        {capitalize(user.nativeLanguage)}
                      </span>
                    </div>

                    {user.bio && <p className="text-sm text-base-content/60 line-clamp-2">{user.bio}</p>}

                    <button
                      className={`btn w-full rounded-xl normal-case font-semibold transition-transform duration-200 ${
                        hasSentRequest
                          ? "btn-disabled"
                          : "btn-primary shadow-glow hover:scale-[1.01] active:scale-[0.99]"
                      }`}
                      disabled={hasSentRequest || isPending}
                      onClick={() => {
                        sendRequestMutation(user._id);
                        setOutgoingRequestIds((prev) => new Set(prev).add(user._id));
                      }}
                    >
                      {hasSentRequest ? (
                        <>
                          <CheckCircleIcon className="size-4 mr-2" />
                          Request Sent
                        </>
                      ) : (
                        "Send Friend Request"
                      )}
                    </button>
                  </motion.div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </Layout>
  );
}
