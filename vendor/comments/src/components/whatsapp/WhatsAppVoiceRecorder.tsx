import React, { useRef } from "react";
import { Play, Pause, Trash2, Send, ChevronLeft, ChevronUp, Mic, Lock } from "lucide-react";
import { resolveMediaUrl } from "@geeksman/core-ui";
import {
  useAudioPlayer,
  UseVoiceRecorderReturn,
  UseAudioPlayerReturn
} from "../../hooks/useAudio";

// ---------------------------------------------------------------------
// 1. WhatsApp Voice Recording Bar (Presentational Component)
// ---------------------------------------------------------------------
export interface WhatsAppVoiceRecordingBarProps {
  isRecording?: boolean;
  formattedTime?: string;
  onCancel?: () => void;
  onSend?: (audioFileOrDuration?: File | number, durationSeconds?: number) => void;
  recorder?: UseVoiceRecorderReturn;
}

export const WhatsAppVoiceRecordingBar: React.FC<WhatsAppVoiceRecordingBarProps> = ({
  isRecording: propIsRecording = false,
  formattedTime: propFormattedTime,
  onCancel,
  onSend,
  recorder
}) => {
  const isRecording = recorder ? recorder.isRecording : propIsRecording;
  const formattedTime = recorder ? recorder.formattedTime : (propFormattedTime || "00:00");
  const isLocked = recorder ? recorder.isLocked : true;
  const isCancelHovered = recorder ? recorder.isCancelHovered : false;
  const slideOffset = recorder ? Math.max(-100, Math.min(0, recorder.slideOffset)) : 0;

  if (!isRecording) return null;

  const handleDiscard = () => {
    if (recorder) {
      recorder.cancelRecording();
    }
    onCancel?.();
  };

  const handleSend = () => {
    if (recorder) {
      recorder.sendRecording();
    } else {
      onSend?.(1, 1);
    }
  };

  // If hands-free locked mode: show full bar with Trash and Send buttons
  if (isLocked) {
    return (
      <div style={styles.recordingContainer}>
        <div style={styles.timerBlock}>
          <span style={styles.pulsingRedDot} />
          <span style={styles.timerText}>{formattedTime}</span>
        </div>

        <div style={styles.lockedModeIndicator}>
          <Lock size={14} color="#008069" style={{ marginRight: '4px' }} />
          <span style={{ fontSize: '0.8rem', color: '#008069', fontWeight: 600 }}>Hands-free</span>
        </div>

        <div style={styles.actionsBlock}>
          <button style={styles.trashBtn} onClick={handleDiscard} type="button" aria-label="Discard recording">
            <Trash2 size={19} color="#EA4335" />
          </button>

          <button style={styles.sendRecordingBtn} onClick={handleSend} type="button" aria-label="Send voice note">
            <Send size={16} color="#ffffff" style={{ marginLeft: "2px" }} />
          </button>
        </div>
      </div>
    );
  }

  // Active Hold-to-Record Mode (WhatsApp standard layout)
  return (
    <div style={styles.recordingContainer}>
      <div style={styles.timerBlock}>
        <span style={styles.pulsingRedDot} />
        <span style={styles.timerText}>{formattedTime}</span>
      </div>

      <div
        style={{
          ...styles.slideHint,
          transform: `translateX(${slideOffset}px)`,
          transition: slideOffset === 0 ? 'transform 0.18s cubic-bezier(0.4, 0, 0.2, 1)' : 'none',
          color: isCancelHovered ? '#EA4335' : '#8696A0'
        }}
      >
        {isCancelHovered ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#EA4335', fontWeight: 600 }}>
            <Trash2 size={17} color="#EA4335" />
            <span style={{ fontSize: '0.84rem' }}>Release to cancel</span>
          </div>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
            <ChevronLeft size={16} color="#8696A0" />
            <span style={{ fontSize: '0.82rem' }}>Slide ❮ to cancel</span>
          </div>
        )}
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------
// 2. WhatsApp Mic Button (Hold to Record, Slide to Cancel, Lock & Tap Guard)
// ---------------------------------------------------------------------
export interface WhatsAppMicButtonProps {
  recorder?: UseVoiceRecorderReturn;
  isMobile?: boolean;
  className?: string;
  style?: React.CSSProperties;
  disabled?: boolean;
}

export const WhatsAppMicButton: React.FC<WhatsAppMicButtonProps> = ({
  recorder,
  isMobile = true,
  className,
  style,
  disabled = false
}) => {
  const touchStartPos = useRef<{ x: number; y: number } | null>(null);
  const touchStartTime = useRef<number>(0);
  const isHoldingRef = useRef<boolean>(false);
  const holdTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [isTouching, setIsTouching] = React.useState<boolean>(false);

  const handleTouchStart = (e: React.TouchEvent<HTMLButtonElement>) => {
    if (disabled || !recorder) return;
    if (e.cancelable) {
      e.preventDefault(); // Stop long-press context menu / text selection
    }
    const touch = e.touches[0];
    touchStartPos.current = { x: touch.clientX, y: touch.clientY };
    touchStartTime.current = Date.now();
    isHoldingRef.current = false;
    setIsTouching(false);

    // Clear any previous timer
    if (holdTimeoutRef.current) {
      clearTimeout(holdTimeoutRef.current);
      holdTimeoutRef.current = null;
    }

    // ONLY start recording if held for >= 250ms!
    // If the user just taps and releases within 250ms, recording NEVER starts!
    holdTimeoutRef.current = setTimeout(() => {
      isHoldingRef.current = true;
      setIsTouching(true);
      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        try { navigator.vibrate(35); } catch (_) {}
      }
      recorder.startRecording(false);
    }, 250);
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLButtonElement>) => {
    if (e.cancelable) {
      e.preventDefault();
    }
    if (!recorder || !touchStartPos.current) return;
    const touch = e.touches[0];
    const dx = touch.clientX - touchStartPos.current.x;

    // If dragged significantly (> 15px) before 250ms, activate hold early
    if (!isHoldingRef.current && Math.abs(dx) > 15) {
      if (holdTimeoutRef.current) {
        clearTimeout(holdTimeoutRef.current);
        holdTimeoutRef.current = null;
      }
      isHoldingRef.current = true;
      setIsTouching(true);
      recorder.startRecording(false);
    }

    if (!isHoldingRef.current) return;

    // Slide left to cancel
    if (dx < 0) {
      recorder.setSlideOffset(dx);
      if (dx < -55) {
        if (!recorder.isCancelHovered && typeof navigator !== 'undefined' && navigator.vibrate) {
          try { navigator.vibrate(25); } catch (_) {}
        }
        recorder.setIsCancelHovered(true);
      } else {
        recorder.setIsCancelHovered(false);
      }
    } else {
      recorder.setSlideOffset(0);
      recorder.setIsCancelHovered(false);
    }
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLButtonElement>) => {
    if (e.cancelable) {
      e.preventDefault();
    }

    // Clear hold timer immediately
    if (holdTimeoutRef.current) {
      clearTimeout(holdTimeoutRef.current);
      holdTimeoutRef.current = null;
    }

    if (!recorder) return;

    if (!isHoldingRef.current) {
      // User simply tapped (< 250ms)! Zero recording started!
      touchStartPos.current = null;
      touchStartTime.current = 0;
      setIsTouching(false);
      recorder.showHint('Hold to record, release to send');
      return;
    }

    // User held and spoke: now releasing!
    const wasCancel = recorder.isCancelHovered;
    touchStartPos.current = null;
    isHoldingRef.current = false;
    touchStartTime.current = 0;
    setIsTouching(false);

    if (wasCancel) {
      // Slid left to cancel
      recorder.cancelRecording();
      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        try { navigator.vibrate([25, 25]); } catch (_) {}
      }
    } else {
      // Held down and released -> Send voice note immediately!
      recorder.sendRecording();
    }
  };

  const handleTouchCancel = (e: React.TouchEvent<HTMLButtonElement>) => {
    if (e.cancelable) {
      e.preventDefault();
    }
    if (holdTimeoutRef.current) {
      clearTimeout(holdTimeoutRef.current);
      holdTimeoutRef.current = null;
    }
    touchStartPos.current = null;
    isHoldingRef.current = false;
    touchStartTime.current = 0;
    setIsTouching(false);
    recorder?.cancelRecording();
  };

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    if (holdTimeoutRef.current) {
      clearTimeout(holdTimeoutRef.current);
      holdTimeoutRef.current = null;
    }
    if (disabled || !recorder) return;

    if (isMobile) {
      // On mobile view: Tap / Click NEVER starts recording!
      if (!recorder.isRecording) {
        recorder.showHint('Hold to record, release to send');
      }
      return;
    }

    // On desktop view: Click toggles hands-free recording for mouse users
    if (!recorder.isRecording) {
      recorder.startRecording(true);
    } else {
      recorder.sendRecording();
    }
  };

    const isHolding = (recorder?.isRecording && !recorder?.isLocked) || isTouching;

  return (
    <div style={styles.micButtonWrapper}>
      {/* WhatsApp Tooltip Hint ("Hold to record, release to send") */}
      {recorder?.hintMessage && (
        <div style={styles.hintPill}>
          {recorder.hintMessage}
        </div>
      )}

      <button
        style={{
          ...(isMobile ? styles.mobileMicFab : styles.desktopMicBtn),
          ...(isHolding ? styles.holdingMicFab : {}),
          ...style
        }}
        className={className}
        type="button"
        disabled={disabled}
        aria-label="Voice note"
        onClick={handleClick}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchCancel}
      >
        <Mic size={isMobile ? 22 : 22} color={isMobile ? "#ffffff" : isHolding ? "#008069" : "#54656F"} />
      </button>
    </div>
  );
};

// ---------------------------------------------------------------------
// 3. WhatsApp Audio Player (Presentational Component)
// ---------------------------------------------------------------------
export interface WhatsAppAudioPlayerProps {
  durationSeconds?: number;
  audioUrl?: string;
  isSelf?: boolean;
  player?: UseAudioPlayerReturn;
}

export const WhatsAppAudioPlayer: React.FC<WhatsAppAudioPlayerProps> = ({
  durationSeconds = 0,
  audioUrl,
  isSelf = true,
  player: externalPlayer
}) => {
  const internalPlayer = useAudioPlayer({ audioUrl, durationSeconds });
  const player = externalPlayer || internalPlayer;
  const resolvedSrc = audioUrl ? resolveMediaUrl(audioUrl) : "";

  return (
    <div style={styles.playerContainer}>
      {resolvedSrc && (
        <audio
          ref={player.audioRef}
          src={resolvedSrc}
          preload="metadata"
          onTimeUpdate={player.handleTimeUpdate}
          onLoadedMetadata={player.handleLoadedMetadata}
          onEnded={player.handleEnded}
        />
      )}
      <button
        style={{
          ...styles.playBtn,
          backgroundColor: isSelf ? "#008069" : "#008069"
        }}
        onClick={player.togglePlay}
        type="button"
        aria-label={player.isPlaying ? "Pause voice note" : "Play voice note"}
      >
        {player.isPlaying ? (
          <Pause size={16} color="#ffffff" />
        ) : (
          <Play size={16} color="#ffffff" style={{ marginLeft: "2px" }} />
        )}
      </button>

      {/* Simulated Audio Waveform Bar */}
      <div style={styles.waveformContainer}>
        <div style={styles.barsRow}>
          {[40, 70, 30, 90, 60, 100, 45, 80, 55, 95, 35, 75, 50, 85, 65, 40, 90, 70, 30, 60].map((h, i) => {
            const isPlayed = (i / 20) * 100 <= player.progress;
            return (
              <div
                key={i}
                onClick={() => player.seekToPercent((i / 20) * 100)}
                style={{
                  ...styles.waveformBar,
                  height: `${h * 0.24}px`,
                  backgroundColor: isPlayed ? "#008069" : "#8696A0",
                  cursor: "pointer"
                }}
              />
            );
          })}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.72rem", color: "#667781", marginTop: "2px" }}>
          <span>{player.displayTimer}</span>
        </div>
      </div>

      <button style={styles.speedBtn} onClick={player.cycleSpeed} type="button">
        {player.playbackSpeed}
      </button>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  recordingContainer: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    flex: 1,
    minWidth: 0,
    backgroundColor: "#FFFFFF",
    borderRadius: "24px",
    padding: "6px 14px",
    boxShadow: "0 1px 3px rgba(11, 20, 26, 0.12)",
    border: "1px solid #E9EDEF"
  },
  timerBlock: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    flexShrink: 0
  },
  pulsingRedDot: {
    width: "10px",
    height: "10px",
    borderRadius: "50%",
    backgroundColor: "#EA4335",
    boxShadow: "0 0 6px rgba(234, 67, 53, 0.8)"
  },
  timerText: {
    fontSize: "0.92rem",
    fontWeight: 600,
    color: "#111B21",
    fontVariantNumeric: "tabular-nums"
  },
  slideHint: {
    display: "flex",
    alignItems: "center",
    gap: "3px",
    color: "#8696A0",
    fontSize: "0.82rem",
    fontWeight: 500,
    whiteSpace: "nowrap"
  },
  slideUpLockHint: {
    display: "flex",
    alignItems: "center",
    color: "#8696A0",
    fontSize: "0.75rem",
    fontWeight: 500,
    whiteSpace: "nowrap"
  },
  lockedModeIndicator: {
    display: "flex",
    alignItems: "center",
    backgroundColor: "#E7F8F0",
    padding: "2px 8px",
    borderRadius: "12px"
  },
  actionsBlock: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    flexShrink: 0
  },
  trashBtn: {
    background: "none",
    border: "none",
    padding: "6px",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: "50%"
  },
  sendRecordingBtn: {
    width: "36px",
    height: "36px",
    borderRadius: "50%",
    backgroundColor: "#008069",
    border: "none",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    boxShadow: "0 2px 4px rgba(0, 128, 105, 0.35)"
  },
  micButtonWrapper: {
    position: "relative",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0
  },
  mobileMicFab: {
    width: "46px",
    height: "46px",
    borderRadius: "50%",
    backgroundColor: "#008069",
    border: "none",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    flexShrink: 0,
    boxShadow: "0 2px 4px rgba(0, 128, 105, 0.4)",
    touchAction: "none",
    userSelect: "none",
    WebkitUserSelect: "none",
    transition: "transform 0.15s cubic-bezier(0.4, 0, 0.2, 1), background-color 0.15s ease, box-shadow 0.15s ease"
  },
  holdingMicFab: {
    transform: "scale(1.22)",
    backgroundColor: "#00a884",
    boxShadow: "0 0 0 8px rgba(0, 168, 132, 0.28), 0 4px 14px rgba(0, 168, 132, 0.5)",
  },
  desktopMicBtn: {
    background: "none",
    border: "none",
    padding: "8px",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: "50%"
  },
  verticalLockTunnel: {
    position: "absolute",
    bottom: "54px",
    backgroundColor: "#FFFFFF",
    borderRadius: "20px",
    width: "36px",
    padding: "8px 4px 6px 4px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: "2px",
    boxShadow: "0 4px 14px rgba(0, 0, 0, 0.16)",
    border: "1px solid #E9EDEF",
    zIndex: 50,
    pointerEvents: "none",
    transition: "transform 0.08s ease"
  },
  hintPill: {
    position: "absolute",
    bottom: "54px",
    right: 0,
    backgroundColor: "#111B21",
    color: "#FFFFFF",
    fontSize: "0.78rem",
    fontWeight: 500,
    padding: "6px 12px",
    borderRadius: "16px",
    whiteSpace: "nowrap",
    boxShadow: "0 4px 12px rgba(0, 0, 0, 0.25)",
    zIndex: 100,
    pointerEvents: "none",
    animation: "fadeIn 0.2s ease"
  },
  playerContainer: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    minWidth: "220px",
    maxWidth: "280px",
    padding: "4px 0"
  },
  playBtn: {
    width: "36px",
    height: "36px",
    borderRadius: "50%",
    border: "none",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    flexShrink: 0
  },
  waveformContainer: {
    flex: 1,
    height: "28px",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center"
  },
  barsRow: {
    display: "flex",
    alignItems: "center",
    gap: "3px",
    width: "100%",
    height: "20px"
  },
  waveformBar: {
    flex: 1,
    borderRadius: "2px",
    transition: "background-color 0.1s ease"
  },
  speedBtn: {
    backgroundColor: "rgba(0, 0, 0, 0.08)",
    border: "none",
    borderRadius: "12px",
    padding: "3px 7px",
    fontSize: "0.72rem",
    fontWeight: 700,
    color: "#54656F",
    cursor: "pointer",
    flexShrink: 0
  }
};
