import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { StreamChat } from "stream-chat";
import {
  Channel,
  Chat,
  MessageInput,
  MessageList,
  Thread,
  Window,
} from "stream-chat-react";
import { VideoIcon, RefreshCwIcon, WifiOffIcon, ImageIcon, PhoneIcon } from "lucide-react";
import toast from "react-hot-toast";

import Layout from "../components/Layout";
import PageLoader from "../components/PageLoader";
import ChatHeader from "../components/ChatHeader";
import WallpaperPicker from "../components/WallpaperPicker";
import { useStreamToken } from "../hooks/useStreamToken";
import { useWallpaper } from "../hooks/useWallpaper";
import { useCallActions } from "../context/CallProvider";
import { getWallpaperById } from "../constants/wallpapers";
import { getStreamSafeImage } from "../lib/stream";

const STREAM_API_KEY = import.meta.env.VITE_STREAM_API_KEY;

export default function ChatPage({ authUser }) {
  const { id: targetUserId } = useParams();
  const { data: tokenData } = useStreamToken(authUser);

  const [chatClient, setChatClient] = useState(null);
  const [channel, setChannel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryKey, setRetryKey] = useState(0);
  const [showWallpaperPicker, setShowWallpaperPicker] = useState(false);
  const { wallpaper, setWallpaper } = useWallpaper(authUser?._id);
  const { startAudioCall, isCallActive } = useCallActions();

  const initChat = useCallback(async () => {
    if (!tokenData?.token || !authUser) return;
    if (!targetUserId) {
      setError("This conversation link looks invalid.");
      setLoading(false);
      return;
    }

    let isCancelled = false;
    setLoading(true);
    setError(null);

    try {
      const client = StreamChat.getInstance(STREAM_API_KEY);

      if (!client.userID) {
        await client.connectUser(
          {
            id: authUser._id,
            name: authUser.fullName,
            image: getStreamSafeImage(authUser.profilePic, authUser._id),
          },
          tokenData.token
        );
      }

      const channelId = [authUser._id, targetUserId].sort().join("-");
      const currChannel = client.channel("messaging", channelId, {
        members: [authUser._id, targetUserId],
      });

      await currChannel.watch({ presence: true });

      if (!isCancelled) {
        setChatClient(client);
        setChannel(currChannel);
      }
    } catch (err) {
      console.error("Error connecting to chat:", err);
      if (!isCancelled) {
        setError("Could not connect to chat. Check your connection and try again.");
      }
    } finally {
      if (!isCancelled) setLoading(false);
    }

    return () => {
      isCancelled = true;
    };
  }, [tokenData, authUser, targetUserId]);

  useEffect(() => {
    initChat();
  }, [initChat, retryKey]);

  function handleVideoCall() {
    if (!channel) return;
    const callUrl = `${window.location.origin}/call/${channel.id}`;
    channel.sendMessage({
      text: `I've started a video call. Join here: ${callUrl}`,
    });
    toast.success("Video call link sent!");
    window.open(callUrl, "_blank");
  }

  function handleAudioCall() {
    if (!channel || !targetUserId) return;
    if (isCallActive) {
      toast.error("You're already on a call.");
      return;
    }
    const member = channel.state?.members?.[targetUserId]?.user;
    startAudioCall({
      _id: targetUserId,
      fullName: member?.name || "Talkly user",
      profilePic: member?.image,
    });
  }

  if (error) {
    return (
      <Layout authUser={authUser} showSidebar={false} backTo="/friends">
        <div className="h-[calc(100dvh-4rem)] flex items-center justify-center p-6">
          <div className="surface-card p-8 max-w-sm w-full text-center">
            <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl bg-error/10 text-error">
              <WifiOffIcon className="size-7" strokeWidth={1.8} />
            </div>
            <h3 className="font-semibold text-lg mb-1.5">Connection failed</h3>
            <p className="text-sm text-base-content/60 mb-6">{error}</p>
            <button
              onClick={() => setRetryKey((k) => k + 1)}
              className="btn btn-primary rounded-xl normal-case font-semibold gap-2 w-full shadow-glow"
            >
              <RefreshCwIcon className="size-4" />
              Try Again
            </button>
          </div>
        </div>
      </Layout>
    );
  }

  if (loading || !chatClient || !channel) return <PageLoader />;

  const activeWallpaper = getWallpaperById(wallpaper?.type === "builtin" ? wallpaper.id : "none");
  const wallpaperStyle =
    wallpaper?.type === "custom"
      ? { backgroundImage: `url(${wallpaper.dataUrl})`, backgroundSize: "cover", backgroundPosition: "center" }
      : activeWallpaper.preview
      ? { backgroundImage: activeWallpaper.preview, backgroundSize: activeWallpaper.backgroundSize || "cover" }
      : {};

  return (
    <Layout authUser={authUser} showSidebar={false} backTo="/friends">
      <div className="h-[calc(100dvh-4rem)] chat-wallpaper-layer" style={wallpaperStyle}>
        <Chat client={chatClient}>
          <Channel channel={channel}>
            <Window>
              <ChatHeader
                channel={channel}
                targetUserId={targetUserId}
                actions={
                  <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setShowWallpaperPicker(true)}
                      aria-label="Change chat wallpaper"
                      className="btn btn-ghost btn-sm btn-circle shrink-0"
                    >
                      <ImageIcon className="size-[18px]" />
                    </button>
                    <button
                      type="button"
                      onClick={handleAudioCall}
                      aria-label="Start audio call"
                      className="btn btn-primary btn-sm btn-circle shadow-md shrink-0"
                    >
                      <PhoneIcon className="size-[18px]" />
                    </button>
                    <button
                      type="button"
                      onClick={handleVideoCall}
                      aria-label="Start video call"
                      className="btn btn-success btn-sm btn-circle shadow-md shrink-0"
                    >
                      <VideoIcon className="size-[18px]" />
                    </button>
                  </div>
                }
              />
              <MessageList />
              <MessageInput focus />
            </Window>
            <Thread />
          </Channel>
        </Chat>
      </div>

      {showWallpaperPicker && (
        <WallpaperPicker
          wallpaper={wallpaper}
          onChange={setWallpaper}
          onClose={() => setShowWallpaperPicker(false)}
        />
      )}
    </Layout>
  );
}
