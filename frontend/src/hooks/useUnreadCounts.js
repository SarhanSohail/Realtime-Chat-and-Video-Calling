import { useQuery } from "@tanstack/react-query";
import { StreamChat } from "stream-chat";
import { useStreamToken } from "./useStreamToken";
import { getStreamSafeImage } from "../lib/stream";

const STREAM_API_KEY = import.meta.env.VITE_STREAM_API_KEY;

export function useUnreadCounts(authUser) {
  const { data: tokenData } = useStreamToken(authUser);

  const { data } = useQuery({
    queryKey: ["unreadCounts", authUser?._id],
    queryFn: async () => {
      const client = StreamChat.getInstance(STREAM_API_KEY);
      if (!client.userID) {
        await client.connectUser(
          { id: authUser._id, name: authUser.fullName, image: getStreamSafeImage(authUser.profilePic, authUser._id) },
          tokenData.token
        );
      }

      const channels = await client.queryChannels(
        { type: "messaging", members: { $in: [authUser._id] } },
        {},
        { limit: 30 }
      );

      const counts = {};
      channels.forEach((channel) => {
        const otherId = Object.keys(channel.state.members || {}).find((id) => id !== authUser._id);
        if (otherId) counts[otherId] = channel.countUnread();
      });
      return counts;
    },
    enabled: !!tokenData?.token && !!authUser,
    refetchInterval: 20000,
    retry: false,
  });

  return data || {};
}
