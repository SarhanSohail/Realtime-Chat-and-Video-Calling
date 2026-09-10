import { Link, useLocation } from "react-router-dom";
import { BellIcon, HomeIcon, ImageIcon, UserIcon, UsersIcon } from "lucide-react";
import { useFriendRequestCount } from "../hooks/useFriendRequestCount";

export default function MobileNav() {
  const location = useLocation();
  const currentPath = location.pathname;
  const requestCount = useFriendRequestCount();

  const navItems = [
    { to: "/", label: "Home", icon: HomeIcon },
    { to: "/friends", label: "Friends", icon: UsersIcon },
    { to: "/posts", label: "Posts", icon: ImageIcon },
    { to: "/notifications", label: "Alerts", icon: BellIcon, badge: requestCount },
    { to: "/profile", label: "Profile", icon: UserIcon },
  ];

  return (
    <nav
      className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-base-100/90 backdrop-blur-xl border-t border-base-content/[0.08] pb-[env(safe-area-inset-bottom)]"
      aria-label="Primary"
    >
      <div className="grid grid-cols-5">
        {navItems.map(({ to, label, icon: Icon, badge }) => {
          const isActive = to === "/" ? currentPath === "/" : currentPath.startsWith(to);
          return (
            <Link
              key={to}
              to={to}
              className="relative flex flex-col items-center justify-center gap-0.5 py-2.5 min-h-[56px] active:bg-base-content/[0.04]"
            >
              <span className="relative">
                <Icon
                  className={`size-[22px] transition-colors ${
                    isActive ? "text-primary" : "text-base-content/45"
                  }`}
                  strokeWidth={isActive ? 2.4 : 2}
                />
                {badge > 0 && (
                  <span className="absolute -top-1 -right-1.5 flex items-center justify-center min-w-[16px] h-[16px] px-1 rounded-full bg-error text-white text-[9px] font-bold leading-none">
                    {badge > 9 ? "9+" : badge}
                  </span>
                )}
              </span>
              <span
                className={`text-[10px] font-semibold ${
                  isActive ? "text-primary" : "text-base-content/45"
                }`}
              >
                {label}
              </span>
              {isActive && (
                <span className="absolute top-0 inset-x-1/4 h-0.5 rounded-full bg-primary" />
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
