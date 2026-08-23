import { useMutation, useQueryClient } from "@tanstack/react-query";
import { signup } from "../lib/api";

export function useSignup() {
  const queryClient = useQueryClient();

  const { mutate, isPending, error } = useMutation({
    mutationFn: signup,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["authUser"] }),
  });

  return { signupMutation: mutate, isPending, error };
}
