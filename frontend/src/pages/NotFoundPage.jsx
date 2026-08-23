import { Link } from "react-router-dom";
import { CompassIcon } from "lucide-react";
import { motion } from "framer-motion";

import Logo from "../components/Logo";

export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-mesh">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="surface-card p-10 max-w-md w-full text-center"
      >
        <div className="mb-6">
          <Logo compact />
        </div>
        <div className="mx-auto mb-5 flex size-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <CompassIcon className="size-8" strokeWidth={1.8} />
        </div>
        <h1 className="text-5xl font-extrabold tracking-tight gradient-text mb-2">404</h1>
        <h2 className="text-lg font-semibold mb-1.5">Page not found</h2>
        <p className="text-sm text-base-content/60 mb-6">
          The page you're looking for doesn't exist or may have moved.
        </p>
        <Link
          to="/"
          className="btn btn-primary rounded-xl normal-case font-semibold shadow-glow w-full"
        >
          Back to Home
        </Link>
      </motion.div>
    </div>
  );
}
