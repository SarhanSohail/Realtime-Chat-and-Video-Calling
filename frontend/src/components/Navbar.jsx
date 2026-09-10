import { useState } from "react";
import { createPortal } from "react-dom";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeftIcon, BellIcon, LogOutIcon, UserIcon, PencilIcon } from "lucide-react";

import Logo from "./Logo";
import ThemeSelector from "./ThemeSelector";
import Avatar from "./Avatar";
import { useLogout } from "../hooks/useLogout";
import { useFriendRequestCount } from "../hooks/useFriendRequestCount";

export default function Navbar({ authUser, backTo }) {
  const navigate = useNavigate();
  const { logoutMutation } = useLogout();
  const requestCount = useFriendRequestCount();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  return (
    <>
      <nav className="bg-base-100/85 backdrop-blur-xl border-b border-base-content/[0.06] sticky top-0 z-30 h-16 flex items-center">
        <div className="container mx-auto px-3 sm:px-6 lg:px-8 w-full">
          <div className="flex items-center justify-between w-full">
            {backTo ? (
              <Link
                to={backTo}
                className="btn btn-ghost btn-circle transition-transform duration-200 hover:scale-105 active:scale-95"
                aria-label="Back"
              >
                <ArrowLeftIcon className="size-5 text-base-content/70" />
              </Link>
            ) : (
              <>
                <div className="lg:hidden">
                  <Logo />
                </div>
                <div className="hidden lg:block" />
              </>
            )}

            <div className="flex items-center gap-1.5 sm:gap-3 ml-auto">
              <Link to="/notifications" className="relative" aria-label="Notifications">
                <button className="btn btn-ghost btn-circle transition-transform duration-300 hover:scale-105 active:scale-95">
                  <BellIcon className="size-5 text-base-content/70" />
                </button>
                {requestCount > 0 && (
                  <span className="absolute top-1 right-1 flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-error text-white text-[10px] font-bold leading-none">
                    {requestCount > 9 ? "9+" : requestCount}
                  </span>
                )}
              </Link>

              <ThemeSelector />

              <div className="dropdown dropdown-end">
                <button tabIndex={0} className="cursor-pointer transition-transform duration-200 hover:scale-105" aria-label="Account menu">
                  <Avatar src={authUser?.profilePic} name={authUser?.fullName} sizeClass="w-9" />
                </button>
                <ul
                  tabIndex={0}
                  className="dropdown-content menu z-40 mt-3 w-[min(14rem,calc(100vw-1.5rem))] rounded-2xl bg-base-100 border border-base-content/[0.08] shadow-lift p-2 animate-scale-in"
                >
                  <li className="px-3 py-2 pointer-events-none">
                    <div className="flex flex-col items-start p-0">
                      <span className="font-semibold text-sm truncate max-w-full">{authUser?.fullName}</span>
                      <span className="text-xs text-base-content/50 truncate max-w-full">{authUser?.email}</span>
                    </div>
                  </li>
                  <div className="divider my-1" />
                  <li>
                    <button
                      onClick={() => {
                        document.activeElement?.blur();
                        navigate("/profile");
                      }}
                      className="rounded-lg text-sm font-medium"
                    >
                      <UserIcon className="size-4" />
                      View Profile
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => {
                        document.activeElement?.blur();
                        navigate("/profile/edit");
                      }}
                      className="rounded-lg text-sm font-medium"
                    >
                      <PencilIcon className="size-4" />
                      Edit Profile
                    </button>
                  </li>
                  <div className="divider my-1" />
                  <li>
                    <button
                      onClick={() => {
                        document.activeElement?.blur();
                        setShowLogoutConfirm(true);
                      }}
                      className="rounded-lg text-sm font-medium text-error"
                    >
                      <LogOutIcon className="size-4" />
                      Log Out
                    </button>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {showLogoutConfirm &&
        createPortal(
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fade-in">
            <div className="surface-card w-full max-w-sm p-6 animate-scale-in">
              <h3 className="font-bold text-lg mb-1.5">Log out of Talkly?</h3>
              <p className="text-sm text-base-content/60 mb-6">
                You'll need to sign in again to access your chats and calls.
              </p>
              <div className="flex gap-3">
                <button
                  className="btn btn-ghost flex-1 rounded-xl normal-case font-semibold"
                  onClick={() => setShowLogoutConfirm(false)}
                >
                  Cancel
                </button>
                <button
                  className="btn btn-error flex-1 rounded-xl normal-case font-semibold text-white"
                  onClick={() => logoutMutation()}
                >
                  Log Out
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
