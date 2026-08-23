import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BellIcon, ChevronRightIcon, MessageSquareIcon, UserCheckIcon, RefreshCwIcon, WifiOffIcon } from "lucide-react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";

import Layout from "../components/Layout";
import RowSkeleton from "../components/RowSkeleton";
import Avatar from "../components/Avatar";
import { acceptFriendRequest, getFriendRequests } from "../lib/api";
import { capitalize } from "../constants";
import { timeAgo } from "../lib/time";

export default function NotificationsPage({ authUser }) {
  const queryClient = useQueryClient();

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["friendRequests"],
    queryFn: getFriendRequests,
  });

  const { mutate: acceptMutation, isPending } = useMutation({
    mutationFn: acceptFriendRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["friendRequests"] });
      queryClient.invalidateQueries({ queryKey: ["friends"] });
      queryClient.invalidateQueries({ queryKey: ["recommendedUsers"] });
      toast.success("Friend request accepted!");
    },
    onError: (error) => toast.error(error.response?.data?.message || "Something went wrong"),
  });

  const incomingRequests = (data?.incomingRequests || []).filter((r) => r?.sender);

  // Accepted requests can involve the current user as either the original
  // sender or recipient — resolve to "the other person" either way so both
  // sides of a friend request see a confirmation once it's accepted.
  const acceptedConnections = (data?.acceptedRequests || [])
    .map((r) => {
      const otherUser = r.sender?._id === authUser?._id ? r.recipient : r.sender;
      return otherUser ? { id: r._id, otherUser, updatedAt: r.updatedAt } : null;
    })
    .filter(Boolean);

  return (
    <Layout authUser={authUser}>
      <div className="p-4 sm:p-6 lg:p-8 max-w-4xl mx-auto space-y-8">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Notifications</h1>

        {isLoading ? (
          <RowSkeleton count={3} />
        ) : isError ? (
          <div className="surface-card p-10 text-center">
            <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl bg-error/10 text-error">
              <WifiOffIcon className="size-7" strokeWidth={1.8} />
            </div>
            <h3 className="font-semibold text-lg mb-1.5">Couldn't load notifications</h3>
            <p className="text-base-content/60 mb-5">Check your connection and try again.</p>
            <button
              onClick={() => refetch()}
              className="btn btn-primary btn-sm rounded-full gap-2 normal-case font-semibold"
            >
              <RefreshCwIcon className="size-4" />
              Retry
            </button>
          </div>
        ) : (
          <>
            {incomingRequests.length > 0 && (
              <section className="space-y-3">
                <h2 className="text-base font-bold flex items-center gap-2">
                  <UserCheckIcon className="size-[18px] text-primary" />
                  Friend Requests
                  <span className="badge badge-primary badge-sm font-semibold">{incomingRequests.length}</span>
                </h2>

                <div className="space-y-3">
                  {incomingRequests.map((request, index) => (
                    <motion.div
                      key={request._id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.04 }}
                      className="surface-card p-4 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="shrink-0">
                          <Avatar src={request.sender.profilePic} name={request.sender.fullName} sizeClass="w-12" />
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-semibold truncate">{request.sender.fullName}</h3>
                          {request.sender.nativeLanguage && (
                            <div className="flex gap-1.5 mt-1 flex-wrap">
                              <span className="badge badge-secondary badge-outline text-xs">
                                {capitalize(request.sender.nativeLanguage)}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>

                      <button
                        className="btn btn-primary btn-sm rounded-full normal-case font-semibold shrink-0"
                        disabled={isPending}
                        onClick={() => acceptMutation(request._id)}
                      >
                        Accept
                      </button>
                    </motion.div>
                  ))}
                </div>
              </section>
            )}

            {acceptedConnections.length > 0 && (
              <section className="space-y-3">
                <h2 className="text-base font-bold flex items-center gap-2">
                  <BellIcon className="size-[18px] text-success" />
                  New Connections
                </h2>

                <div className="space-y-3">
                  {acceptedConnections.map(({ id, otherUser, updatedAt }, index) => (
                    <motion.div
                      key={id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.04 }}
                    >
                      <Link
                        to={`/chat/${otherUser._id}`}
                        className="surface-card surface-card-hover p-4 flex items-center gap-3 group"
                      >
                        <Avatar src={otherUser.profilePic} name={otherUser.fullName} sizeClass="w-10" />
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold truncate">{otherUser.fullName}</h3>
                          <p className="text-sm text-base-content/55 flex items-center gap-1.5">
                            <MessageSquareIcon className="size-3.5" />
                            You're now connected &mdash; say hi!
                          </p>
                        </div>
                        <div className="flex items-center gap-1 shrink-0 text-base-content/40">
                          <span className="text-xs">{timeAgo(updatedAt)}</span>
                          <ChevronRightIcon className="size-4 transition-transform group-hover:translate-x-0.5" />
                        </div>
                      </Link>
                    </motion.div>
                  ))}
                </div>
              </section>
            )}

            {incomingRequests.length === 0 && acceptedConnections.length === 0 && (
              <div className="surface-card p-12 text-center">
                <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <BellIcon className="size-7" strokeWidth={2} />
                </div>
                <h3 className="font-semibold text-lg mb-1.5">No notifications yet</h3>
                <p className="text-base-content/60">
                  When someone sends you a friend request, it will show up here
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </Layout>
  );
}
