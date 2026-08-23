import { MessageCircleHeart } from "lucide-react";

export default function PageLoader() {
  return (
    <div data-testid="page-loader" className="min-h-screen flex items-center justify-center bg-base-100 bg-mesh">
      <div className="flex flex-col items-center gap-4 animate-fade-in">
        <span className="relative flex items-center justify-center size-14 rounded-2xl bg-gradient-to-br from-primary to-secondary shadow-glow">
          <MessageCircleHeart className="size-7 text-primary-content animate-pulse" strokeWidth={2.2} />
        </span>
        <span className="loading loading-dots loading-md text-primary" />
      </div>
    </div>
  );
}
