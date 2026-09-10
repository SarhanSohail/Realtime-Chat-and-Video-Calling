import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { MicIcon, MicOffIcon, PhoneOffIcon } from "lucide-react";
import { CallingState, StreamCall, useCallStateHooks } from "@stream-io/video-react-sdk";
import Avatar from "./Avatar";

function useElapsedSeconds(isActive) {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    if (!isActive) return;
    const interval = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(interval);
  }, [isActive]);

  return seconds;
}

function formatDuration(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function ActiveCallInner({ otherName, otherImage, onEnd }) {
  const { useCallCallingState, useMicrophoneState } = useCallStateHooks();
  const callingState = useCallCallingState();
  const { microphone, isMute } = useMicrophoneState();

  const isConnected = callingState === CallingState.JOINED;
  const elapsed = useElapsedSeconds(isConnected);

  useEffect(() => {
    if (callingState === CallingState.LEFT) {
      onEnd();
    }
  }, [callingState, onEnd]);

  async function toggleMute() {
    try {
      if (isMute) {
        await microphone.enable();
      } else {
        await microphone.disable();
      }
    } catch {
      // Mic toggle can fail if permissions changed mid-call — non-fatal.
    }
  }

  return createPortal(
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-neutral bg-mesh animate-fade-in">
      <div className="flex-1 flex flex-col items-center justify-center">
        <div className="relative mb-5">
          {isConnected && (
            <span className="absolute inset-0 rounded-full bg-success/15 animate-ping" />
          )}
          <Avatar
            src={otherImage}
            name={otherName}
            sizeClass="w-28"
            ringClass="ring-4 ring-primary/20"
            textClass="text-4xl"
          />
        </div>
        <h2 className="text-2xl font-bold tracking-tight text-white mb-1">{otherName}</h2>
        <p className="text-sm text-white/60">
          {isConnected ? formatDuration(elapsed) : "Connecting..."}
        </p>
      </div>

      <div className="pb-12 flex items-center gap-6">
        <button
          onClick={toggleMute}
          aria-label={isMute ? "Unmute microphone" : "Mute microphone"}
          className={`btn btn-circle btn-lg border-none shadow-lg ${
            isMute ? "bg-white text-neutral" : "bg-white/15 text-white hover:bg-white/25"
          }`}
        >
          {isMute ? <MicOffIcon className="size-6" /> : <MicIcon className="size-6" />}
        </button>
        <button
          onClick={onEnd}
          aria-label="End call"
          className="btn btn-circle btn-lg bg-error hover:bg-error/90 border-none text-white shadow-lg"
        >
          <PhoneOffIcon className="size-6" />
        </button>
      </div>
    </div>,
    document.body
  );
}

export default function ActiveAudioCallOverlay({ call, otherName, otherImage, onEnd }) {
  return (
    <StreamCall call={call}>
      <ActiveCallInner otherName={otherName} otherImage={otherImage} onEnd={onEnd} />
    </StreamCall>
  );
}
