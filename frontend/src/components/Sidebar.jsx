import { Link, useLocation } from "react-router-dom";
import { BellIcon, HomeIcon, ImageIcon, UsersIcon } from "lucide-react";
import Logo from "./Logo";
import Avatar from "./Avatar";
import { useFriendRequestCount } from "../hooks/useFriendRequestCount";

export default function Sidebar({ authUser }) {
  const location = useLocation();
  const currentPath = location.pathname;
  const requestCount = useFriendRequestCount();

  const navItems = [
    { to: "/", label: "Home", icon: HomeIcon },
    { to: "/friends", label: "Friends", icon: UsersIcon },
    { to: "/posts", label: "Posts", icon: ImageIcon },
    { to: "/notifications", label: "Notifications", icon: BellIcon, badge: requestCount },
  ];

  return (
    <aside className="w-64 bg-base-200/60 border-r border-base-content/[0.06] hidden lg:flex flex-col h-dvh sticky top-0">
      <div className="p-5 border-b border-base-content/[0.06]">
        <Logo />
      </div>

      <nav className="flex-1 p-3 space-y-1">
        {navItems.map(({ to, label, icon: Icon, badge }) => {
          const isActive = currentPath === to;
          return (
            <Link
              key={to}
              to={to}
              className={`relative flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 ${
                isActive
                  ? "bg-primary text-primary-content shadow-glow"
                  : "text-base-content/70 hover:bg-base-content/[0.06] hover:text-base-content"
              }`}
            >
              <Icon className="size-[18px]" strokeWidth={2.2} />
              <span className="flex-1">{label}</span>
              {badge > 0 && (
                <span
                  className={`flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-bold leading-none ${
                    isActive ? "bg-primary-content/25 text-primary-content" : "bg-error text-white"
                  }`}
                >
                  {badge > 9 ? "9+" : badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-base-content/[0.06]">
        <Link
          to="/profile"
          className="flex items-center gap-3 p-2 rounded-xl bg-base-100/70 border border-base-content/[0.06] hover:border-primary/30 transition-colors group"
        >
          <Avatar src={authUser?.profilePic} name={authUser?.fullName} sizeClass="w-10" />
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-sm truncate group-hover:text-primary transition-colors">
              {authUser?.fullName}
            </p>
            <p className="text-xs text-success flex items-center gap-1.5 font-medium">
              <span className="relative flex size-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-60" />
                <span className="relative inline-flex rounded-full size-2 bg-success" />
              </span>
              Online
            </p>
          </div>
        </Link>
      </div>
    </aside>
  );
}
