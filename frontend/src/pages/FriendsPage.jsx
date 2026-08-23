import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { SearchIcon, RefreshCwIcon, WifiOffIcon } from "lucide-react";

import Layout from "../components/Layout";
import FriendCard from "../components/FriendCard";
import NoFriendsFound from "../components/NoFriendsFound";
import CardSkeleton from "../components/CardSkeleton";
import { useUnreadCounts } from "../hooks/useUnreadCounts";
import { getMyFriends } from "../lib/api";

export default function FriendsPage({ authUser }) {
  const [search, setSearch] = useState("");

  const { data: rawFriends, isLoading, isError, refetch } = useQuery({
    queryKey: ["friends"],
    queryFn: getMyFriends,
  });

  // Friend refs pointing at deleted accounts populate as null; filter those out
  // so a stale reference never crashes the page.
  const friends = useMemo(() => (rawFriends || []).filter(Boolean), [rawFriends]);

  const unreadCounts = useUnreadCounts(authUser);

  const filteredFriends = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return friends;
    return friends.filter(
      (f) => f.fullName?.toLowerCase().includes(q) || f.nativeLanguage?.toLowerCase().includes(q)
    );
  }, [friends, search]);

  return (
    <Layout authUser={authUser}>
      <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Your Friends</h1>
            <p className="text-base-content/55 text-sm mt-1">
              {friends.length > 0
                ? `${friends.length} friend${friends.length === 1 ? "" : "s"}`
                : "Your connections will show up here"}
            </p>
          </div>

          {friends.length > 0 && (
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
          )}
        </div>

        {isLoading ? (
          <CardSkeleton />
        ) : isError ? (
          <div className="surface-card p-10 text-center">
            <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl bg-error/10 text-error">
              <WifiOffIcon className="size-7" strokeWidth={1.8} />
            </div>
            <h3 className="font-semibold text-lg mb-1.5">Couldn't load your friends</h3>
            <p className="text-base-content/60 mb-5">Check your connection and try again.</p>
            <button
              onClick={() => refetch()}
              className="btn btn-primary btn-sm rounded-full gap-2 normal-case font-semibold"
            >
              <RefreshCwIcon className="size-4" />
              Retry
            </button>
          </div>
        ) : friends.length === 0 ? (
          <NoFriendsFound />
        ) : filteredFriends.length === 0 ? (
          <div className="surface-card p-10 text-center">
            <h3 className="font-semibold text-lg mb-1.5">No matches found</h3>
            <p className="text-base-content/60">Try a different name or language.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredFriends.map((friend) => (
              <FriendCard key={friend._id} friend={friend} unreadCount={unreadCounts[friend._id]} />
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
