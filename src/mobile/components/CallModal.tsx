import React, { useEffect, useRef, useState } from 'react';
import { Phone, Video, X, Mic, MicOff, Video as VideoIcon, VideoOff } from 'lucide-react';
import { useFirebase } from '../../context/FirebaseContext';

interface CallModalProps {
  isOpen: boolean;
  onClose: () => void;
  type: 'voice' | 'video';
  remoteUser: { id: string; name: string; profilePic?: string };
  isIncoming?: boolean;
  incomingOffer?: any;
}

export default function CallModal({ isOpen, onClose, type, remoteUser, isIncoming, incomingOffer }: CallModalProps) {
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(type === 'voice');
  const [callStatus, setCallStatus] = useState(isIncoming ? 'Incoming...' : 'Calling...');
  const [callAccepted, setCallAccepted] = useState(false);
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const { user } = useFirebase();

  useEffect(() => {
    if (localVideoRef.current && stream) {
      localVideoRef.current.srcObject = stream;
    }
  }, [stream]);

  useEffect(() => {
    if (isOpen) {
      setupMedia();
      
      // Simulate call connection after 2 seconds if outgoing
      if (!isIncoming) {
        const timer = setTimeout(() => {
          setCallAccepted(true);
          setCallStatus('Connected');
        }, 2000);
        return () => clearTimeout(timer);
      }
    }
    return () => {
      cleanup();
    };
  }, [isOpen]);

  const cleanup = () => {
    stream?.getTracks().forEach(track => track.stop());
    setStream(null);
    setCallAccepted(false);
  };

  const setupMedia = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: type === 'video',
        audio: true,
      });
      setStream(mediaStream);
    } catch (err) {
      console.error('Failed to get media stream', err);
      // In local mode, we might still want to show the UI even if media fails
      setCallStatus('Media Error - Simulated Call');
    }
  };

  const acceptCall = () => {
    setCallAccepted(true);
    setCallStatus('Connected');
  };

  const handleHangup = () => {
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] bg-zinc-900 flex flex-col items-center justify-center p-8 text-white">
      <div className="flex-1 flex flex-col items-center justify-center w-full max-w-md">
        <div className="relative w-full aspect-[3/4] mb-8">
          {callAccepted ? (
            <div className="w-full h-full flex flex-col items-center justify-center bg-zinc-800 rounded-3xl overflow-hidden">
              {type === 'video' ? (
                <div className="w-full h-full bg-zinc-700 flex items-center justify-center">
                  <VideoIcon className="w-20 h-20 text-zinc-500" />
                  <p className="absolute bottom-10 text-sm text-zinc-400">Video Call Simulated</p>
                </div>
              ) : (
                <>
                  <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-primary shadow-2xl mb-4">
                    <img 
                      src={remoteUser.profilePic || `https://picsum.photos/seed/${remoteUser.name}/200/200`} 
                      alt={remoteUser.name} 
                      className="w-full h-full object-cover" 
                    />
                  </div>
                  <h2 className="text-2xl font-bold">{remoteUser.name}</h2>
                  <p className="text-emerald-400 font-medium mt-2">Connected</p>
                </>
              )}
            </div>
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-zinc-800 rounded-3xl">
              <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-primary shadow-2xl mb-4">
                <img 
                  src={remoteUser.profilePic || `https://picsum.photos/seed/${remoteUser.name}/200/200`} 
                  alt={remoteUser.name} 
                  className="w-full h-full object-cover" 
                />
              </div>
              <h2 className="text-2xl font-bold">{remoteUser.name}</h2>
              <p className="text-primary font-medium animate-pulse mt-2">{callStatus}</p>
            </div>
          )}
          
          {stream && (
            <div className={`absolute bottom-4 right-4 w-32 h-48 bg-zinc-800 rounded-xl overflow-hidden border-2 border-white/20 shadow-lg transition-opacity ${type === 'video' ? 'opacity-100' : 'opacity-0'}`}>
              <video
                ref={localVideoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
              />
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-6 mb-12">
        <button 
          onClick={() => {
            setIsMuted(!isMuted);
            if (stream) stream.getAudioTracks()[0].enabled = isMuted;
          }}
          className={`p-4 rounded-full transition-all ${isMuted ? 'bg-red-500 text-white' : 'bg-white/10 text-white hover:bg-white/20'}`}
        >
          {isMuted ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
        </button>

        {type === 'video' && (
          <button 
            onClick={() => {
              setIsVideoOff(!isVideoOff);
              if (stream) {
                const videoTrack = stream.getVideoTracks()[0];
                if (videoTrack) videoTrack.enabled = isVideoOff;
              }
            }}
            className={`p-4 rounded-full transition-all ${isVideoOff ? 'bg-red-500 text-white' : 'bg-white/10 text-white hover:bg-white/20'}`}
          >
            {isVideoOff ? <VideoOff className="w-6 h-6" /> : <VideoIcon className="w-6 h-6" />}
          </button>
        )}

        {isIncoming && !callAccepted ? (
          <button 
            onClick={acceptCall}
            className="p-6 bg-emerald-500 text-white rounded-full hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-500/20 active:scale-95"
          >
            <Phone className="w-8 h-8" />
          </button>
        ) : null}

        <button 
          onClick={handleHangup}
          className="p-6 bg-red-500 text-white rounded-full hover:bg-red-600 transition-all shadow-lg shadow-red-500/20 active:scale-95"
        >
          <X className="w-8 h-8" />
        </button>
      </div>
    </div>
  );
}
