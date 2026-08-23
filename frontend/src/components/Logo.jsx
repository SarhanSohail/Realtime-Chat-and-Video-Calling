import { MessageCircleHeart } from "lucide-react";
import { Link } from "react-router-dom";

export default function Logo({ compact = false }) {
  return (
    <Link to="/" className="flex items-center gap-2.5 group">
      <span className="flex items-center justify-center size-9 rounded-xl bg-gradient-to-br from-primary to-secondary text-primary-content shadow-glow transition-transform duration-300 group-hover:scale-105 group-hover:rotate-3">
        <MessageCircleHeart className="size-5" strokeWidth={2.2} />
      </span>
      {!compact && (
        <span className="text-xl font-extrabold tracking-tight gradient-text">Talkly</span>
      )}
    </Link>
  );
}
