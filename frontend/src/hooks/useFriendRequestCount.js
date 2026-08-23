import { useQuery } from "@tanstack/react-query";
import { getFriendRequests } from "../lib/api";

export function useFriendRequestCount() {
  const { data } = useQuery({
    queryKey: ["friendRequests"],
    queryFn: getFriendRequests,
    refetchInterval: 30000,
  });

  return data?.incomingRequests?.length || 0;
}
