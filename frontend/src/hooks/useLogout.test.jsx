import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, waitFor, act } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useLogout } from "./useLogout";

vi.mock("../lib/api", () => ({
  logout: vi.fn(),
}));

vi.mock("stream-chat", () => ({
  StreamChat: {
    getInstance: () => ({ userID: undefined, disconnectUser: vi.fn() }),
  },
}));

// eslint-disable-next-line import/order
import { logout } from "../lib/api";

function createWrapper() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return function Wrapper({ children }) {
    return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  };
}

describe("useLogout", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // jsdom's window.location.href is read-only by default; give tests a
    // writable stand-in so we can assert the redirect actually happened.
    delete window.location;
    window.location = { href: "" };
  });

  it("redirects to /login when the logout request succeeds", async () => {
    logout.mockResolvedValueOnce({ success: true });

    const { result } = renderHook(() => useLogout(), { wrapper: createWrapper() });

    act(() => {
      result.current.logoutMutation();
    });

    await waitFor(() => {
      expect(window.location.href).toBe("/login");
    });
  });

  it("still redirects to /login when the logout request fails", async () => {
    // This is the exact bug report: the person clicks "Log Out" while the
    // session is already broken (repeated 401s elsewhere), the API call
    // itself fails, and the button used to do nothing at all.
    logout.mockRejectedValueOnce(new Error("Network error"));

    const { result } = renderHook(() => useLogout(), { wrapper: createWrapper() });

    act(() => {
      result.current.logoutMutation();
    });

    await waitFor(() => {
      expect(window.location.href).toBe("/login");
    });
  });
});
