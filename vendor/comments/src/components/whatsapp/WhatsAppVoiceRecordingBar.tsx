import React from "react";
import { Trash2, Send, ChevronLeft, Lock } from "lucide-react";
import { UseVoiceRecorderReturn } from "../../hooks/useAudio";
import { voiceRecorderStyles as styles } from "./WhatsAppVoiceRecorder.styles";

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
