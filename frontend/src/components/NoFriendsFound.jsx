import { UsersRound } from "lucide-react";

export default function NoFriendsFound() {
  return (
    <div className="surface-card p-10 text-center animate-fade-up">
      <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <UsersRound className="size-7" strokeWidth={2} />
      </div>
      <h3 className="font-semibold text-lg mb-1.5">No friends yet</h3>
      <p className="text-base-content/60 max-w-sm mx-auto">
        Connect with people below to start chatting!
      </p>
    </div>
  );
}
