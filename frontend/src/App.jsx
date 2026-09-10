import { lazy, Suspense } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AnimatePresence, motion } from "framer-motion";

import { useAuthUser } from "./hooks/useAuthUser";
import { useTheme } from "./hooks/useTheme";
import PageLoader from "./components/PageLoader";
import CallProvider from "./context/CallProvider";

import SignUpPage from "./pages/SignUpPage";
import LoginPage from "./pages/LoginPage";
import OnboardingPage from "./pages/OnboardingPage";
import HomePage from "./pages/HomePage";
import FriendsPage from "./pages/FriendsPage";
import NotificationsPage from "./pages/NotificationsPage";
import PostsPage from "./pages/PostsPage";
import ProfilePage from "./pages/ProfilePage";
import EditProfilePage from "./pages/EditProfilePage";
import NotFoundPage from "./pages/NotFoundPage";

// Chat and video calling pull in the heaviest dependencies in the app
// (stream-chat-react, @stream-io/video-react-sdk). Lazy-loading them keeps
// those out of the initial bundle so people who are just browsing friends
// or notifications never have to download that code.
const ChatPage = lazy(() => import("./pages/ChatPage"));
const CallPage = lazy(() => import("./pages/CallPage"));

function PageTransition({ children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      className="h-full"
    >
      {children}
    </motion.div>
  );
}

export default function App() {
  const { authUser, isLoading } = useAuthUser();
  useTheme();

  const location = useLocation();
  const isAuthenticated = Boolean(authUser);
  const isOnboarded = Boolean(authUser?.isOnboarded);

  if (isLoading) return <PageLoader />;

  return (
    <CallProvider authUser={isAuthenticated && isOnboarded ? authUser : null}>
      <div className="h-dvh bg-base-100 text-base-content">
        <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route
            path="/"
            element={
              isAuthenticated && isOnboarded ? (
                <PageTransition>
                  <HomePage authUser={authUser} />
                </PageTransition>
              ) : (
                <Navigate to={!isAuthenticated ? "/login" : "/onboarding"} />
              )
            }
          />

          <Route
            path="/signup"
            element={
              !isAuthenticated ? (
                <PageTransition>
                  <SignUpPage />
                </PageTransition>
              ) : (
                <Navigate to={isOnboarded ? "/" : "/onboarding"} />
              )
            }
          />

          <Route
            path="/login"
            element={
              !isAuthenticated ? (
                <PageTransition>
                  <LoginPage />
                </PageTransition>
              ) : (
                <Navigate to={isOnboarded ? "/" : "/onboarding"} />
              )
            }
          />

          <Route
            path="/onboarding"
            element={
              isAuthenticated ? (
                isOnboarded ? (
                  <Navigate to="/" />
                ) : (
                  <PageTransition>
                    <OnboardingPage authUser={authUser} />
                  </PageTransition>
                )
              ) : (
                <Navigate to="/login" />
              )
            }
          />

          <Route
            path="/friends"
            element={
              isAuthenticated && isOnboarded ? (
                <PageTransition>
                  <FriendsPage authUser={authUser} />
                </PageTransition>
              ) : (
                <Navigate to={!isAuthenticated ? "/login" : "/onboarding"} />
              )
            }
          />

          <Route
            path="/posts"
            element={
              isAuthenticated && isOnboarded ? (
                <PageTransition>
                  <PostsPage authUser={authUser} />
                </PageTransition>
              ) : (
                <Navigate to={!isAuthenticated ? "/login" : "/onboarding"} />
              )
            }
          />

          <Route
            path="/notifications"
            element={
              isAuthenticated && isOnboarded ? (
                <PageTransition>
                  <NotificationsPage authUser={authUser} />
                </PageTransition>
              ) : (
                <Navigate to={!isAuthenticated ? "/login" : "/onboarding"} />
              )
            }
          />

          <Route
            path="/profile"
            element={
              isAuthenticated && isOnboarded ? (
                <PageTransition>
                  <ProfilePage authUser={authUser} />
                </PageTransition>
              ) : (
                <Navigate to={!isAuthenticated ? "/login" : "/onboarding"} />
              )
            }
          />

          <Route
            path="/profile/edit"
            element={
              isAuthenticated && isOnboarded ? (
                <PageTransition>
                  <EditProfilePage authUser={authUser} />
                </PageTransition>
              ) : (
                <Navigate to={!isAuthenticated ? "/login" : "/onboarding"} />
              )
            }
          />

          <Route
            path="/profile/:id"
            element={
              isAuthenticated && isOnboarded ? (
                <PageTransition>
                  <ProfilePage authUser={authUser} />
                </PageTransition>
              ) : (
                <Navigate to={!isAuthenticated ? "/login" : "/onboarding"} />
              )
            }
          />

          <Route
            path="/chat/:id"
            element={
              isAuthenticated && isOnboarded ? (
                <Suspense fallback={<PageLoader />}>
                  <ChatPage authUser={authUser} />
                </Suspense>
              ) : (
                <Navigate to={!isAuthenticated ? "/login" : "/onboarding"} />
              )
            }
          />

          <Route
            path="/call/:id"
            element={
              isAuthenticated && isOnboarded ? (
                <Suspense fallback={<PageLoader />}>
                  <CallPage authUser={authUser} />
                </Suspense>
              ) : (
                <Navigate to={!isAuthenticated ? "/login" : "/onboarding"} />
              )
            }
          />

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </AnimatePresence>

      <Toaster
        position="top-center"
        toastOptions={{
          className: "rounded-xl font-medium text-sm",
        }}
      />
      </div>
    </CallProvider>
  );
}
