import { Link } from "react-router-dom";
import { MessageSquareText } from "lucide-react";
import { motion } from "framer-motion";
import LanguageFlag from "./LanguageFlag";
import Avatar from "./Avatar";
import { capitalize } from "../constants";

export default function FriendCard({ friend, unreadCount = 0 }) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className="surface-card surface-card-hover p-4 space-y-3.5"
    >
      <Link to={`/profile/${friend._id}`} className="flex items-center gap-3 group">
        <div className="relative">
          <Avatar src={friend.profilePic} name={friend.fullName} sizeClass="w-12" />
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-error text-white text-[10px] font-bold leading-none ring-2 ring-base-100">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </div>
        <h3 className="font-semibold truncate flex-1 group-hover:text-primary transition-colors">
          {friend.fullName}
        </h3>
      </Link>

      <div className="flex flex-wrap gap-1.5">
        <span className="badge badge-secondary badge-outline text-xs font-medium py-2.5">
          <LanguageFlag language={friend.nativeLanguage} />
          {capitalize(friend.nativeLanguage)}
        </span>
      </div>

      <Link
        to={`/chat/${friend._id}`}
        className="btn btn-outline btn-primary w-full btn-sm gap-2 normal-case font-semibold"
      >
        <MessageSquareText className="size-4" />
        {unreadCount > 0 ? `Message (${unreadCount} new)` : "Message"}
      </Link>
    </motion.div>
  );
}
