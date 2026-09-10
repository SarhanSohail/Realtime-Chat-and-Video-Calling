import { useEffect } from "react";
import { CallingState, StreamCall, useCallStateHooks } from "@stream-io/video-react-sdk";

function WatcherInner({ onJoined, onEnded }) {
  const { useCallCallingState } = useCallStateHooks();
  const callingState = useCallCallingState();

  useEffect(() => {
    if (callingState === CallingState.JOINED) {
      onJoined();
    } else if (callingState === CallingState.LEFT) {
      onEnded();
    }
  }, [callingState, onJoined, onEnded]);

  return null;
}

/** Renders nothing visible — just watches call state so the parent knows
 * when the callee accepts (JOINED) or the call ends without being
 * accepted (LEFT: rejected, timed out, or cancelled). */
export default function OutgoingCallWatcher({ call, onJoined, onEnded }) {
  return (
    <StreamCall call={call}>
      <WatcherInner onJoined={onJoined} onEnded={onEnded} />
    </StreamCall>
  );
}
