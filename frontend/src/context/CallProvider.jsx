import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { StreamVideo, StreamVideoClient } from "@stream-io/video-react-sdk";
import toast from "react-hot-toast";

import { useStreamToken } from "../hooks/useStreamToken";
import { getStreamSafeImage } from "../lib/stream";
import IncomingCallOverlay from "../components/IncomingCallOverlay";
import OutgoingCallOverlay from "../components/OutgoingCallOverlay";
import OutgoingCallWatcher from "../components/OutgoingCallWatcher";
import ActiveAudioCallOverlay from "../components/ActiveAudioCallOverlay";

const STREAM_API_KEY = import.meta.env.VITE_STREAM_API_KEY;

const CallContext = createContext(null);

export function useCallActions() {
  const ctx = useContext(CallContext);
  if (!ctx) throw new Error("useCallActions must be used within CallProvider");
  return ctx;
}

/**
 * Keeps a single persistent Stream Video connection alive for the whole
 * authenticated session (not just while on a call screen), so an incoming
 * call can ring the person no matter which page they're on — matching how
 * a real calling app behaves. Mounted once in App.jsx, above the routes.
 */
export default function CallProvider({ authUser, children }) {
  const { data: tokenData } = useStreamToken(authUser);
  const clientRef = useRef(null);
  const [client, setClient] = useState(null);

  const [incomingCall, setIncomingCall] = useState(null); // { call, callerName, callerImage }
  const [outgoingCall, setOutgoingCall] = useState(null); // { call, calleeName, calleeImage }
  const [activeCall, setActiveCall] = useState(null); // { call, otherName, otherImage }

  useEffect(() => {
    if (!tokenData?.token || !authUser) return;
    if (clientRef.current) return;

    const videoClient = new StreamVideoClient({
      apiKey: STREAM_API_KEY,
      user: {
        id: authUser._id,
        name: authUser.fullName,
        image: getStreamSafeImage(authUser.profilePic, authUser._id),
      },
      token: tokenData.token,
    });

    clientRef.current = videoClient;
    setClient(videoClient);

    function handleRing(event) {
      const call = event.call;
      // Calls we ourselves created come through this event too — we
      // already track those locally as `outgoingCall`, so ignore them here.
      if (call.state.createdBy?.id === authUser._id) return;

      const caller = call.state.createdBy;
      setIncomingCall({ call, callerName: caller?.name || "Someone", callerImage: caller?.image });
    }

    videoClient.on("call.ring", handleRing);

    return () => {
      videoClient.off("call.ring", handleRing);
    };
  }, [tokenData, authUser]);

  const startAudioCall = useCallback(
    async (targetUser) => {
      const videoClient = clientRef.current;
      if (!videoClient) {
        toast.error("Still connecting — try again in a moment.");
        return;
      }

      try {
        const call = videoClient.call("default", crypto.randomUUID());
        await call.getOrCreate({
          ring: true,
          data: { members: [{ user_id: authUser._id }, { user_id: targetUser._id }] },
        });

        try {
          await call.camera.disable();
        } catch {
          // Non-fatal — the call is still audio-first even if this call fails.
        }

        setOutgoingCall({ call, calleeName: targetUser.fullName, calleeImage: targetUser.profilePic });
      } catch (err) {
        console.error("Error starting call:", err);
        toast.error("Could not start the call.");
      }
    },
    [authUser]
  );

  const handleOutgoingJoined = useCallback(() => {
    setOutgoingCall((current) => {
      if (!current) return current;
      setActiveCall({ call: current.call, otherName: current.calleeName, otherImage: current.calleeImage });
      return null;
    });
  }, []);

  const handleOutgoingEnded = useCallback(() => {
    setOutgoingCall(null);
  }, []);

  const acceptCall = useCallback(async () => {
    if (!incomingCall) return;
    const { call, callerName, callerImage } = incomingCall;
    setIncomingCall(null);

    try {
      await call.join();
      try {
        await call.camera.disable();
      } catch {
        // Non-fatal.
      }
      setActiveCall({ call, otherName: callerName, otherImage: callerImage });
    } catch (err) {
      console.error("Error accepting call:", err);
      toast.error("Could not join the call.");
    }
  }, [incomingCall]);

  const rejectCall = useCallback(async () => {
    if (!incomingCall) return;
    const { call } = incomingCall;
    setIncomingCall(null);
    try {
      await call.reject();
    } catch {
      // Best-effort — the overlay is already dismissed either way.
    }
  }, [incomingCall]);

  const cancelOutgoingCall = useCallback(async () => {
    if (!outgoingCall) return;
    const { call } = outgoingCall;
    setOutgoingCall(null);
    try {
      await call.leave({ reject: true });
    } catch {
      // Best-effort.
    }
  }, [outgoingCall]);

  const endActiveCall = useCallback(async () => {
    if (!activeCall) {
      setActiveCall(null);
      return;
    }
    const { call } = activeCall;
    setActiveCall(null);
    try {
      await call.leave();
    } catch {
      // Best-effort — the overlay is already dismissed either way.
    }
  }, [activeCall]);

  return (
    <CallContext.Provider value={{ startAudioCall, isCallActive: Boolean(incomingCall || outgoingCall || activeCall) }}>
      {children}

      {client && (
        <StreamVideo client={client}>
          {incomingCall && (
            <IncomingCallOverlay
              callerName={incomingCall.callerName}
              callerImage={incomingCall.callerImage}
              onAccept={acceptCall}
              onReject={rejectCall}
            />
          )}

          {outgoingCall && !activeCall && (
            <>
              <OutgoingCallOverlay calleeName={outgoingCall.calleeName} calleeImage={outgoingCall.calleeImage} onCancel={cancelOutgoingCall} />
              <OutgoingCallWatcher call={outgoingCall.call} onJoined={handleOutgoingJoined} onEnded={handleOutgoingEnded} />
            </>
          )}

          {activeCall && (
            <ActiveAudioCallOverlay
              call={activeCall.call}
              otherName={activeCall.otherName}
              otherImage={activeCall.otherImage}
              onEnd={endActiveCall}
            />
          )}
        </StreamVideo>
      )}
    </CallContext.Provider>
  );
}
