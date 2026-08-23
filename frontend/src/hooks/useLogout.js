import { useMutation, useQueryClient } from "@tanstack/react-query";
import { StreamChat } from "stream-chat";
import { logout } from "../lib/api";

const STREAM_API_KEY = import.meta.env.VITE_STREAM_API_KEY;

export function useLogout() {
  const queryClient = useQueryClient();

  const { mutate, isPending } = useMutation({
    mutationFn: logout,
    // onSettled (not onSuccess): the person should never get stuck on a
    // "logging out..." click that silently does nothing because the network
    // request failed (offline, rate-limited, session already invalid,
    // etc). Clear local state regardless of whether the server call
    // actually succeeded — worst case the httpOnly cookie lingers
    // server-side until it naturally expires, but the person is never
    // left stuck mid-logout.
    onSettled: async () => {
      try {
        const client = StreamChat.getInstance(STREAM_API_KEY);
        if (client.userID) {
          await client.disconnectUser();
        }
      } catch {
        // Non-fatal — worst case the next login reconnects cleanly anyway.
      }

      queryClient.clear();
      queryClient.setQueryData(["authUser"], null);

      // Deliberately a hard navigation, not React Router's navigate().
      // Getting the person out of their session is the one thing this
      // button must never fail at — a full page load guarantees a
      // completely fresh app state (no stale hook subscriptions, no
      // dependency on cache-update timing) and always lands on /login,
      // regardless of whatever page or state they were on when they
      // clicked. The tiny cost of a full reload is worth that guarantee.
      window.location.href = "/login";
    },
  });

  return { logoutMutation: mutate, isPending };
}
