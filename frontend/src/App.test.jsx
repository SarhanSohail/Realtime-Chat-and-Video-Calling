import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

// Stub every page so this file tests App's route-guarding decisions in
// isolation, without needing to mock each page's own data fetching.
vi.mock("./pages/LoginPage", () => ({ default: () => <div>LoginPageStub</div> }));
vi.mock("./pages/SignUpPage", () => ({ default: () => <div>SignUpPageStub</div> }));
vi.mock("./pages/OnboardingPage", () => ({ default: () => <div>OnboardingPageStub</div> }));
vi.mock("./pages/HomePage", () => ({ default: () => <div>HomePageStub</div> }));
vi.mock("./pages/FriendsPage", () => ({ default: () => <div>FriendsPageStub</div> }));
vi.mock("./pages/NotificationsPage", () => ({ default: () => <div>NotificationsPageStub</div> }));
vi.mock("./pages/ProfilePage", () => ({ default: () => <div>ProfilePageStub</div> }));
vi.mock("./pages/EditProfilePage", () => ({ default: () => <div>EditProfilePageStub</div> }));
vi.mock("./pages/NotFoundPage", () => ({ default: () => <div>NotFoundPageStub</div> }));
vi.mock("./pages/ChatPage", () => ({ default: () => <div>ChatPageStub</div> }));
vi.mock("./pages/CallPage", () => ({ default: () => <div>CallPageStub</div> }));
vi.mock("./hooks/useTheme", () => ({ useTheme: () => {} }));
vi.mock("./hooks/useAuthUser");

import { useAuthUser } from "./hooks/useAuthUser";
import App from "./App";

function renderAt(path) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe("App route guards", () => {
  it("shows the page loader while the auth check is in flight", () => {
    useAuthUser.mockReturnValue({ authUser: undefined, isLoading: true });
    renderAt("/");
    expect(screen.getByTestId("page-loader")).toBeInTheDocument();
  });

  it("sends a signed-out visitor to the login page", () => {
    useAuthUser.mockReturnValue({ authUser: null, isLoading: false });
    renderAt("/");
    expect(screen.getByText("LoginPageStub")).toBeInTheDocument();
  });

  it("sends a signed-out visitor away from /friends to login, not the friends page", () => {
    useAuthUser.mockReturnValue({ authUser: null, isLoading: false });
    renderAt("/friends");
    expect(screen.getByText("LoginPageStub")).toBeInTheDocument();
    expect(screen.queryByText("FriendsPageStub")).not.toBeInTheDocument();
  });

  it("sends a signed-in, not-yet-onboarded user to onboarding", () => {
    useAuthUser.mockReturnValue({
      authUser: { _id: "1", fullName: "Jane", isOnboarded: false },
      isLoading: false,
    });
    renderAt("/");
    expect(screen.getByText("OnboardingPageStub")).toBeInTheDocument();
  });

  it("does not let a not-yet-onboarded user reach the friends page directly", () => {
    useAuthUser.mockReturnValue({
      authUser: { _id: "1", fullName: "Jane", isOnboarded: false },
      isLoading: false,
    });
    renderAt("/friends");
    expect(screen.getByText("OnboardingPageStub")).toBeInTheDocument();
  });

  it("shows the home page for a fully signed-in, onboarded user", () => {
    useAuthUser.mockReturnValue({
      authUser: { _id: "1", fullName: "Jane", isOnboarded: true },
      isLoading: false,
    });
    renderAt("/");
    expect(screen.getByText("HomePageStub")).toBeInTheDocument();
  });

  it("redirects an already-signed-in user away from /login back to home", () => {
    useAuthUser.mockReturnValue({
      authUser: { _id: "1", fullName: "Jane", isOnboarded: true },
      isLoading: false,
    });
    renderAt("/login");
    expect(screen.getByText("HomePageStub")).toBeInTheDocument();
  });

  it("shows a 404 page for an unknown route", () => {
    useAuthUser.mockReturnValue({
      authUser: { _id: "1", fullName: "Jane", isOnboarded: true },
      isLoading: false,
    });
    renderAt("/this-route-does-not-exist");
    expect(screen.getByText("NotFoundPageStub")).toBeInTheDocument();
  });
});
