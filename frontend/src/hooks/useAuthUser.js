import { useQuery } from "@tanstack/react-query";
import { getAuthUser } from "../lib/api";

export function useAuthUser() {
  const { data, isLoading, error } = useQuery({
    queryKey: ["authUser"],
    queryFn: getAuthUser,
  });

  return { authUser: data?.user, isLoading, error };
}
