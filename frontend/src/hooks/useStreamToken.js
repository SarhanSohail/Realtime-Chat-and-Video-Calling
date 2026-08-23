import { useQuery } from "@tanstack/react-query";
import { getStreamToken } from "../lib/api";

export function useStreamToken(authUser) {
  return useQuery({
    queryKey: ["streamToken"],
    queryFn: getStreamToken,
    enabled: !!authUser,
    staleTime: 1000 * 60 * 50, // tokens are valid for a while; avoid refetching every render
  });
}
