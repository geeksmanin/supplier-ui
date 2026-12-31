import React from 'react';

export const voiceRecorderStyles: Record<string, React.CSSProperties> = {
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
