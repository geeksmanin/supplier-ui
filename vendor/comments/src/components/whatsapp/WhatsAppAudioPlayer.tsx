import React from "react";
import { Play, Pause } from "lucide-react";
import { resolveMediaUrl } from "@geeksman/core-ui";
import { useAudioPlayer, UseAudioPlayerReturn } from "../../hooks/useAudio";
import { voiceRecorderStyles as styles } from "./WhatsAppVoiceRecorder.styles";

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
