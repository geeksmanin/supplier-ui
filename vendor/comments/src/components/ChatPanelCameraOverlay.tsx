import React from 'react';
import { X, RefreshCw, Mic, MicOff, Square, Circle } from 'lucide-react';

export interface ChatPanelCameraOverlayProps {
  cameraActive: boolean;
  stopCamera: () => void;
  recordingVideo: boolean;
  recordingTime: number;
  maxVideoDurationSeconds: number;
  videoRef: React.RefObject<HTMLVideoElement | null>;
  facingMode: string;
  toggleCameraFacing: () => void;
  videoMicMuted: boolean;
  toggleVideoMic: () => void;
  capturePhoto: () => void;
  startVideoRecord: () => void;
  stopVideoRecord: () => void;
}

export type ChatPanelCameraOverlayDesktopProps = ChatPanelCameraOverlayProps;

export const ChatPanelCameraOverlay: React.FC<ChatPanelCameraOverlayProps> = ({
  cameraActive,
  stopCamera,
  recordingVideo,
  recordingTime,
  maxVideoDurationSeconds,
  videoRef,
  facingMode,
  toggleCameraFacing,
  videoMicMuted,
  toggleVideoMic,
  capturePhoto,
  startVideoRecord,
  stopVideoRecord
}) => {
  if (!cameraActive) return null;

  return (
    <div style={{
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'black',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 100,
      padding: '0'
    }}>
      <button
        onClick={stopCamera}
        style={{
          position: 'absolute',
          top: '1.5rem',
          right: '1.5rem',
          backgroundColor: 'rgba(0,0,0,0.5)',
          border: 'none',
          color: 'white',
          width: '40px',
          height: '40px',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          zIndex: 102,
          backdropFilter: 'blur(10px)'
        }}
      >
        <X size={20} />
      </button>

      {recordingVideo && (
        <div style={{
          position: 'absolute',
          top: '1.5rem',
          left: '1.5rem',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          backgroundColor: 'rgba(239, 68, 68, 0.25)',
          border: '1px solid rgba(239, 68, 68, 0.4)',
          padding: '0.4rem 0.8rem',
          borderRadius: '20px',
          color: 'var(--danger, red)',
          fontSize: '0.75rem',
          fontWeight: 800,
          zIndex: 102
        }}>
          <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--danger, red)', display: 'inline-block' }} />
          REC {String(Math.floor(recordingTime / 60)).padStart(2, '0')}:{String(recordingTime % 60).padStart(2, '0')} / {String(Math.floor(maxVideoDurationSeconds / 60)).padStart(2, '0')}:{String(maxVideoDurationSeconds % 60).padStart(2, '0')}
        </div>
      )}

      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          transform: facingMode === 'user' ? 'scaleX(-1)' : 'none'
        }}
      />

      <div style={{
        position: 'absolute',
        bottom: '2rem',
        left: '50%',
        transform: 'translateX(-50%)',
        display: 'flex',
        alignItems: 'center',
        gap: '2.5rem',
        zIndex: 102,
        backgroundColor: 'rgba(0,0,0,0.5)',
        padding: '1rem 2rem',
        borderRadius: '40px',
        backdropFilter: 'blur(15px)'
      }}>
        <button
          type="button"
          onClick={toggleCameraFacing}
          style={{
            background: 'rgba(255,255,255,0.15)',
            color: 'white',
            border: 'none',
            width: '46px',
            height: '46px',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer'
          }}
          title="Flip Camera"
        >
          <RefreshCw size={20} />
        </button>

        <button
          type="button"
          onClick={toggleVideoMic}
          style={{
            background: videoMicMuted ? 'rgba(239, 68, 68, 0.4)' : 'rgba(34, 197, 94, 0.4)',
            color: 'white',
            border: 'none',
            width: '46px',
            height: '46px',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer'
          }}
          title={videoMicMuted ? "Unmute Microphone" : "Mute Microphone"}
        >
          {videoMicMuted ? <MicOff size={20} /> : <Mic size={20} />}
        </button>

        <button
          onClick={capturePhoto}
          style={{
            width: '76px',
            height: '76px',
            borderRadius: '50%',
            backgroundColor: 'transparent',
            border: '4px solid white',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            padding: '0'
          }}
          title="Capture Photo"
        >
          <div style={{
            width: '58px',
            height: '58px',
            borderRadius: '50%',
            backgroundColor: 'white'
          }} />
        </button>

        {recordingVideo ? (
          <button
            onClick={stopVideoRecord}
            style={{
              background: 'var(--danger, red)',
              color: 'white',
              border: 'none',
              width: '46px',
              height: '46px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer'
            }}
            title="Stop Recording"
          >
            <Square size={18} fill="white" />
          </button>
        ) : (
          <button
            onClick={startVideoRecord}
            style={{
              background: 'rgba(255,255,255,0.15)',
              color: 'var(--danger, red)',
              border: 'none',
              width: '46px',
              height: '46px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer'
            }}
            title="Record Video"
          >
            <Circle size={22} fill="var(--danger, red)" stroke="var(--danger, red)" />
          </button>
        )}
      </div>
    </div>
  );
};

export const ChatPanelCameraOverlayDesktop = ChatPanelCameraOverlay;

