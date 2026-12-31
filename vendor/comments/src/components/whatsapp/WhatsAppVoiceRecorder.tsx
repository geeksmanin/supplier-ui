import React, { useRef } from "react";
import { Mic } from "lucide-react";
import { UseVoiceRecorderReturn } from "../../hooks/useAudio";
import { voiceRecorderStyles as styles } from "./WhatsAppVoiceRecorder.styles";

export { WhatsAppVoiceRecordingBar } from "./WhatsAppVoiceRecordingBar";
export type { WhatsAppVoiceRecordingBarProps } from "./WhatsAppVoiceRecordingBar";
export { WhatsAppAudioPlayer } from "./WhatsAppAudioPlayer";
export type { WhatsAppAudioPlayerProps } from "./WhatsAppAudioPlayer";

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
