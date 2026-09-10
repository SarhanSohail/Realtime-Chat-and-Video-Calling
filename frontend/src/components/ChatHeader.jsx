import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useChatContext } from "stream-chat-react";
import Avatar from "./Avatar";
import { timeAgo } from "../lib/time";

export default function ChatHeader({ channel, targetUserId, fallbackName, actions }) {
  const { client } = useChatContext();

  function readMember() {
    return channel?.state?.members?.[targetUserId]?.user || client.state.users[targetUserId] || null;
  }

  const [member, setMember] = useState(readMember);

  useEffect(() => {
    setMember(readMember());

    function handlePresenceChange(event) {
      if (event.user?.id === targetUserId) {
        setMember((prev) => ({ ...prev, ...event.user }));
      }
    }

    client.on("user.presence.changed", handlePresenceChange);
    return () => client.off("user.presence.changed", handlePresenceChange);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [client, channel, targetUserId]);

  const name = member?.name || fallbackName || "Chat";
  const isOnline = Boolean(member?.online);
  const statusText = isOnline
    ? "Online"
    : member?.last_active
    ? `Last seen ${timeAgo(member.last_active)}`
    : "Offline";

  return (
    <div className="flex items-center gap-3 px-4 py-3 border-b border-base-content/[0.08] bg-base-100">
      <Link to={`/profile/${targetUserId}`} className="flex items-center gap-3 min-w-0 flex-1 group">
        <div className="relative shrink-0">
          <Avatar src={member?.image} name={name} sizeClass="w-10" />
          {isOnline && (
            <span className="absolute bottom-0 right-0 size-2.5 rounded-full bg-success ring-2 ring-base-100" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="font-semibold truncate leading-tight group-hover:text-primary transition-colors">
            {name}
          </h2>
          <p className={`text-xs leading-tight ${isOnline ? "text-success" : "text-base-content/50"}`}>
            {statusText}
          </p>
        </div>
      </Link>
      {actions && <div className="shrink-0">{actions}</div>}
    </div>
  );
}
