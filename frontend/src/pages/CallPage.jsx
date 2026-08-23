import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  CallControls,
  CallingState,
  SpeakerLayout,
  StreamCall,
  StreamTheme,
  StreamVideo,
  StreamVideoClient,
  useCallStateHooks,
} from "@stream-io/video-react-sdk";
import { RefreshCwIcon, WifiOffIcon, XIcon } from "lucide-react";
import toast from "react-hot-toast";

import PageLoader from "../components/PageLoader";
import { useStreamToken } from "../hooks/useStreamToken";
import { getStreamSafeImage } from "../lib/stream";

const STREAM_API_KEY = import.meta.env.VITE_STREAM_API_KEY;

export default function CallPage({ authUser }) {
  const { id: callId } = useParams();
  const navigate = useNavigate();
  const { data: tokenData } = useStreamToken(authUser);

  const [videoClient, setVideoClient] = useState(null);
  const [call, setCall] = useState(null);
  const [isConnecting, setIsConnecting] = useState(true);
  const [error, setError] = useState(null);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let client;
    let callInstance;
    let isCancelled = false;

    async function initCall() {
      if (!tokenData?.token || !authUser || !callId) return;

      setIsConnecting(true);
      setError(null);

      try {
        client = new StreamVideoClient({
          apiKey: STREAM_API_KEY,
          user: {
            id: authUser._id,
            name: authUser.fullName,
            image: getStreamSafeImage(authUser.profilePic, authUser._id),
          },
          token: tokenData.token,
        });

        callInstance = client.call("default", callId);
        await callInstance.join({ create: true });

        if (!isCancelled) {
          setVideoClient(client);
          setCall(callInstance);
        }
      } catch (err) {
        console.error("Error joining call:", err);
        if (!isCancelled) {
          setError("Could not join the call. Check your camera/microphone permissions and connection.");
        }
        toast.error("Could not join the call.");
      } finally {
        if (!isCancelled) setIsConnecting(false);
      }
    }

    initCall();

    return () => {
      isCancelled = true;
      callInstance?.leave().catch(() => {});
      client?.disconnectUser();
    };
  }, [tokenData, authUser, callId, retryKey]);

  if (error) {
    return (
      <div className="h-dvh flex items-center justify-center p-6 bg-neutral bg-mesh">
        <div className="surface-card p-8 max-w-sm w-full text-center">
          <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl bg-error/10 text-error">
            <WifiOffIcon className="size-7" strokeWidth={1.8} />
          </div>
          <h3 className="font-semibold text-lg mb-1.5">Couldn't join call</h3>
          <p className="text-sm text-base-content/60 mb-6">{error}</p>
          <div className="flex gap-3">
            <button
              onClick={() => navigate(-1)}
              className="btn btn-ghost flex-1 rounded-xl normal-case font-semibold gap-2"
            >
              <XIcon className="size-4" />
              Leave
            </button>
            <button
              onClick={() => setRetryKey((k) => k + 1)}
              className="btn btn-primary flex-1 rounded-xl normal-case font-semibold gap-2 shadow-glow"
            >
              <RefreshCwIcon className="size-4" />
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (isConnecting || !videoClient || !call) return <PageLoader />;

  return (
    <div className="h-dvh bg-neutral">
      <StreamVideo client={videoClient}>
        <StreamCall call={call}>
          <CallContent />
        </StreamCall>
      </StreamVideo>
    </div>
  );
}

function CallContent() {
  const { useCallCallingState } = useCallStateHooks();
  const callingState = useCallCallingState();
  const navigate = useNavigate();

  if (callingState === CallingState.LEFT) {
    navigate("/");
    return null;
  }

  return (
    <StreamTheme>
      <SpeakerLayout />
      <CallControls />
    </StreamTheme>
  );
}
