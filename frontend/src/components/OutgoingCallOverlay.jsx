import { createPortal } from "react-dom";
import { motion } from "framer-motion";
import { PhoneOffIcon } from "lucide-react";
import Avatar from "./Avatar";

export default function OutgoingCallOverlay({ calleeName, calleeImage, onCancel }) {
  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-md animate-fade-in">
      <motion.div
        initial={{ opacity: 0, y: 16, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="surface-card p-8 max-w-sm w-full mx-4 text-center"
      >
        <p className="text-sm text-base-content/50 font-medium mb-4">Calling...</p>

        <div className="relative mx-auto mb-4 w-fit">
          <span className="absolute inset-0 rounded-full bg-primary/20 animate-ping" />
          <Avatar src={calleeImage} name={calleeName} sizeClass="w-24" ringClass="ring-4 ring-primary/20" textClass="text-3xl" />
        </div>

        <h2 className="text-xl font-bold tracking-tight mb-1">{calleeName}</h2>
        <p className="text-sm text-base-content/55 mb-8">Ringing...</p>

        <button
          onClick={onCancel}
          aria-label="Cancel call"
          className="btn btn-circle btn-lg bg-error hover:bg-error/90 border-none text-white shadow-lg mx-auto"
        >
          <PhoneOffIcon className="size-6" />
        </button>
      </motion.div>
    </div>,
    document.body
  );
}
