import React, { useState, useRef, useEffect, useCallback } from 'react';
import { uploadMediaFile } from '@geeksman/core-ui';

// ---------------------------------------------------------------------
// 1. Helper formatting functions
// ---------------------------------------------------------------------
export function formatAudioTimer(totalSec: number, fallbackDuration: number = 0): string {
  if (!isFinite(totalSec) || isNaN(totalSec) || totalSec <= 0) {
    if (fallbackDuration > 0 && isFinite(fallbackDuration) && !isNaN(fallbackDuration)) {
      totalSec = fallbackDuration;
    } else {
      return '0:00';
    }
  }
  const cleanSec = Math.max(0, Math.floor(totalSec));
  const mins = Math.floor(cleanSec / 60);
  const secs = cleanSec % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function formatRecordingTimer(totalSec: number): string {
  const cleanSec = Math.max(0, Math.floor(totalSec));
  const mins = Math.floor(cleanSec / 60);
  const secs = cleanSec % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

// ---------------------------------------------------------------------
// 2. Voice Recording Hook (useVoiceRecorder)
// ---------------------------------------------------------------------
export interface UseVoiceRecorderOptions {
  onSendVoiceNote?: (audioFileOrDuration: File | number, durationSeconds?: number) => void;
  onSendMessage?: (text: string, replyToMsgId?: string) => void;
  onSendImage?: (url: string, caption: string, replyToMsgId?: string, file?: File) => void;
  replyToMsgId?: string;
  folder?: string;
  onSuccess?: () => void;
  onError?: (err: any) => void;
}

export interface UseVoiceRecorderReturn {
  isRecording: boolean;
  seconds: number;
  formattedTime: string;
  isUploading: boolean;
  isLocked: boolean;
  slideOffset: number;
  isCancelHovered: boolean;
  hintMessage: string | null;
  startRecording: (locked?: boolean) => Promise<void>;
  cancelRecording: () => void;
  sendRecording: () => Promise<void>;
  stopAndSend: (minDurationMs?: number) => Promise<void>;
  lockRecording: () => void;
  setSlideOffset: (offset: number) => void;
  setIsCancelHovered: (hovered: boolean) => void;
  showHint: (msg: string) => void;
  handleSendVoiceNote: (audioFileOrDuration: File | number, durationSeconds?: number, customReplyToId?: string) => Promise<void>;
}

export function useVoiceRecorder(options: UseVoiceRecorderOptions = {}): UseVoiceRecorderReturn {
  const {
    onSendVoiceNote,
    onSendMessage,
    onSendImage,
    replyToMsgId,
    folder = 'samwad_audio',
    onSuccess,
    onError,
  } = options;

  const [isRecording, setIsRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const [slideOffset, setSlideOffset] = useState(0);
  const [isCancelHovered, setIsCancelHovered] = useState(false);
  const [hintMessage, setHintMessage] = useState<string | null>(null);

  const streamRef = useRef<MediaStream | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const recordingTimeRef = useRef<number>(0);
  const recordingStartTimeRef = useRef<number>(0);
  const hintTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showHint = useCallback((msg: string) => {
    setHintMessage(msg);
    if (hintTimeoutRef.current) clearTimeout(hintTimeoutRef.current);
    hintTimeoutRef.current = setTimeout(() => {
      setHintMessage(null);
    }, 2200);
  }, []);

  // Live timer tick
  useEffect(() => {
    if (!isRecording) {
      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = null;
      setSeconds(0);
      recordingTimeRef.current = 0;
      return;
    }

    timerRef.current = setInterval(() => {
      setSeconds((prev) => {
        const next = prev + 1;
        recordingTimeRef.current = next;
        return next;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = null;
    };
  }, [isRecording]);

  // Clean up media tracks and timers on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (hintTimeoutRef.current) clearTimeout(hintTimeoutRef.current);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
    };
  }, []);

  const isStartingRef = useRef<boolean>(false);
  const pendingActionRef = useRef<'send' | 'cancel' | null>(null);

  const cancelRecording = useCallback(() => {
    pendingActionRef.current = 'cancel';
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch (_) {}
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    mediaRecorderRef.current = null;
    chunksRef.current = [];
    recordingStartTimeRef.current = 0;
    isStartingRef.current = false;
    setSlideOffset(0);
    setIsCancelHovered(false);
    setIsLocked(false);
    setIsRecording(false);
  }, []);

  const handleSendVoiceNote = useCallback(
    async (audioFileOrDuration: File | number, durationSec?: number, customReplyToId?: string) => {
      setIsRecording(false);
      setIsLocked(false);
      setSlideOffset(0);
      setIsCancelHovered(false);
      const effectiveReplyId = customReplyToId !== undefined ? customReplyToId : replyToMsgId;

      if (audioFileOrDuration instanceof File) {
        if (onSendVoiceNote) {
          onSendVoiceNote(audioFileOrDuration, durationSec || 0);
          onSuccess?.();
        } else {
          try {
            setIsUploading(true);
            const audioUrl = await uploadMediaFile(audioFileOrDuration, folder);
            if (onSendImage) {
              onSendImage(audioUrl, `🎤 Voice note (${durationSec || 0}s)`, effectiveReplyId, audioFileOrDuration);
            } else if (onSendMessage) {
              onSendMessage(`🎤 Voice note (${durationSec || 0}s)`, effectiveReplyId);
            }
            onSuccess?.();
          } catch (err) {
            console.error('Failed to upload voice note:', err);
            onError?.(err);
            if (onSendMessage) {
              onSendMessage(`🎤 Voice note (${durationSec || 0}s)`, effectiveReplyId);
            }
          } finally {
            setIsUploading(false);
          }
        }
      } else {
        const dur = typeof audioFileOrDuration === 'number' ? audioFileOrDuration : (durationSec || 0);
        if (onSendVoiceNote) {
          onSendVoiceNote(dur, dur);
        } else if (onSendMessage) {
          onSendMessage(`🎤 Voice note (${dur}s)`, effectiveReplyId);
        }
        onSuccess?.();
      }
    },
    [onSendVoiceNote, onSendMessage, onSendImage, replyToMsgId, folder, onSuccess, onError]
  );

  const sendRecording = useCallback(async () => {
    // If still obtaining microphone permission/stream, flag for immediate send once ready
    if (isStartingRef.current) {
      pendingActionRef.current = 'send';
      return;
    }

    const recorder = mediaRecorderRef.current;
    if (!recorder || recorder.state === 'inactive') {
      cancelRecording();
      return;
    }

    const startMs = recordingStartTimeRef.current || Date.now();
    const finalSec = Math.max(1, Math.round((Date.now() - startMs) / 1000));

    recorder.onstop = () => {
      try {
        const mime = recorder.mimeType || 'audio/webm';
        const blob = new Blob(chunksRef.current, { type: mime });
        let ext = 'webm';
        if (mime.includes('mp4') || mime.includes('aac')) {
          ext = 'mp4';
        } else if (mime.includes('ogg')) {
          ext = 'ogg';
        } else if (mime.includes('3gpp')) {
          ext = '3gp';
        }
        const file = new File([blob], `voice_note_${Date.now()}.${ext}`, { type: mime });
        handleSendVoiceNote(file, finalSec);
      } catch (err) {
        console.error('Failed to build voice note file:', err);
        handleSendVoiceNote(finalSec, finalSec);
      } finally {
        if (streamRef.current) {
          streamRef.current.getTracks().forEach((track) => track.stop());
          streamRef.current = null;
        }
        mediaRecorderRef.current = null;
        chunksRef.current = [];
      }
    };

    try {
      if (typeof recorder.requestData === 'function' && recorder.state === 'recording') {
        recorder.requestData();
      }
      recorder.stop();
    } catch (_) {
      cancelRecording();
    }
  }, [cancelRecording, handleSendVoiceNote]);

  const startRecording = useCallback(async (locked: boolean = false) => {
    if (isStartingRef.current) return;
    try {
      isStartingRef.current = true;
      pendingActionRef.current = null;
      chunksRef.current = [];
      setSlideOffset(0);
      setIsCancelHovered(false);
      setIsLocked(locked);

      // Check MediaDevices support (Secure Context check)
      const mediaDevices = navigator.mediaDevices || (navigator as any).webkitMediaDevices;
      let stream: MediaStream;

      if (mediaDevices && typeof mediaDevices.getUserMedia === 'function') {
        stream = await mediaDevices.getUserMedia({ audio: true });
      } else {
        const legacyGetUserMedia =
          (navigator as any).getUserMedia ||
          (navigator as any).webkitGetUserMedia ||
          (navigator as any).mozGetUserMedia;

        if (legacyGetUserMedia) {
          stream = await new Promise<MediaStream>((resolve, reject) => {
            legacyGetUserMedia.call(navigator, { audio: true }, resolve, reject);
          });
        } else {
          const isHttp =
            typeof window !== 'undefined' &&
            window.location.protocol === 'http:' &&
            window.location.hostname !== 'localhost' &&
            window.location.hostname !== '127.0.0.1';

          const errMsg = isHttp
            ? 'Microphone requires HTTPS on mobile browsers. Please use HTTPS, localhost, or the Android app.'
            : 'Microphone is not supported on this browser/device.';

          console.error('Microphone access blocked:', errMsg);
          showHint('Mic requires HTTPS');
          onError?.(new Error(errMsg));
          cancelRecording();
          isStartingRef.current = false;
          return;
        }
      }

      // If user cancelled while getUserMedia prompt was opening
      if (pendingActionRef.current === 'cancel') {
        stream.getTracks().forEach((track) => track.stop());
        isStartingRef.current = false;
        pendingActionRef.current = null;
        return;
      }

      streamRef.current = stream;

      let mimeType: string | undefined = undefined;
      if (typeof MediaRecorder !== 'undefined') {
        const candidates = [
          'audio/webm;codecs=opus',
          'audio/webm',
          'audio/mp4',
          'audio/aac',
          'audio/ogg;codecs=opus',
          'audio/ogg',
          'audio/3gpp',
        ];
        for (const candidate of candidates) {
          try {
            if (MediaRecorder.isTypeSupported(candidate)) {
              mimeType = candidate;
              break;
            }
          } catch (_) {}
        }
      }

      let recorder: MediaRecorder;
      if (mimeType) {
        try {
          recorder = new MediaRecorder(stream, { mimeType });
        } catch (_) {
          recorder = new MediaRecorder(stream);
        }
      } else {
        recorder = new MediaRecorder(stream);
      }

      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      try {
        recorder.start(250);
      } catch (_) {
        recorder.start();
      }

      recordingStartTimeRef.current = Date.now();
      setIsRecording(true);
      isStartingRef.current = false;

      // If user already released finger while getUserMedia was resolving, dispatch send now!
      if (pendingActionRef.current === 'send') {
        pendingActionRef.current = null;
        setTimeout(() => {
          sendRecording();
        }, 300);
      }
    } catch (err) {
      console.error('Failed to access microphone:', err);
      isStartingRef.current = false;
      pendingActionRef.current = null;
      onError?.(err);
      cancelRecording();
    }
  }, [onError, cancelRecording, showHint, sendRecording]);





  const stopAndSend = useCallback(
    async (minDurationMs: number = 1000) => {
      const elapsed = Date.now() - (recordingStartTimeRef.current || 0);
      if (elapsed < minDurationMs) {
        cancelRecording();
        showHint('Hold to record, release to send');
        return;
      }
      await sendRecording();
    },
    [cancelRecording, sendRecording, showHint]
  );

  const lockRecording = useCallback(() => {
    setIsLocked(true);
    setSlideOffset(0);
    setIsCancelHovered(false);
  }, []);

  return {
    isRecording,
    seconds,
    formattedTime: formatRecordingTimer(seconds),
    isUploading,
    isLocked,
    slideOffset,
    isCancelHovered,
    hintMessage,
    startRecording,
    cancelRecording,
    sendRecording,
    stopAndSend,
    lockRecording,
    setSlideOffset,
    setIsCancelHovered,
    showHint,
    handleSendVoiceNote,
  };
}

// ---------------------------------------------------------------------
// 3. Audio Playback Hook (useAudioPlayer)
// ---------------------------------------------------------------------
export interface UseAudioPlayerOptions {
  audioUrl?: string;
  durationSeconds?: number;
}

export interface UseAudioPlayerReturn {
  isPlaying: boolean;
  progress: number;
  currentTime: number;
  duration: number;
  playbackSpeed: '1x' | '1.5x' | '2x';
  displayTimer: string;
  audioRef: React.RefObject<HTMLAudioElement | null>;
  togglePlay: () => void;
  seekTo: (percentOrSec: number, isSeconds?: boolean) => void;
  seekToPercent: (percent: number) => void;
  cycleSpeed: () => void;
  handleTimeUpdate: () => void;
  handleLoadedMetadata: () => void;
  handleEnded: () => void;
}

export function useAudioPlayer(options: UseAudioPlayerOptions = {}): UseAudioPlayerReturn {
  const { audioUrl, durationSeconds = 0 } = options;

  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<'1x' | '1.5x' | '2x'>('1x');
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState<number>(() => {
    return typeof durationSeconds === 'number' && isFinite(durationSeconds) && durationSeconds > 0
      ? durationSeconds
      : 0;
  });
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (typeof durationSeconds === 'number' && isFinite(durationSeconds) && durationSeconds > 0) {
      setDuration((prev) => (isFinite(prev) && prev > 0 ? prev : durationSeconds));
    }
  }, [durationSeconds]);

  const togglePlay = useCallback(() => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch((err) => {
          console.warn('Audio play error:', err);
          setIsPlaying(false);
        });
    }
  }, [isPlaying]);

  const handleLoadedMetadata = useCallback(() => {
    const el = audioRef.current;
    if (!el) return;
    const d = el.duration;
    if (typeof d === 'number' && isFinite(d) && !isNaN(d) && d > 0) {
      setDuration(d);
    } else if (d === Infinity) {
      // Chromium WebM duration workaround
      const prev = el.currentTime || 0;
      const onSeeked = () => {
        el.removeEventListener('seeked', onSeeked);
        if (typeof el.duration === 'number' && isFinite(el.duration) && !isNaN(el.duration) && el.duration > 0) {
          setDuration(el.duration);
        }
        el.currentTime = prev;
      };
      el.addEventListener('seeked', onSeeked, { once: true });
      el.currentTime = 1e101;
    }
  }, []);

  const handleTimeUpdate = useCallback(() => {
    const el = audioRef.current;
    if (!el) return;
    const cur = el.currentTime;
    setCurrentTime(cur);

    let dur = duration;
    const audioDur = el.duration;
    if (typeof audioDur === 'number' && isFinite(audioDur) && !isNaN(audioDur) && audioDur > 0) {
      dur = audioDur;
      if (dur !== duration) setDuration(dur);
    } else if (!isFinite(dur) || dur <= 0) {
      dur = typeof durationSeconds === 'number' && isFinite(durationSeconds) && durationSeconds > 0
        ? durationSeconds
        : cur;
    }
    if (cur > dur) {
      dur = cur;
      setDuration(cur);
    }

    if (dur > 0) {
      setProgress(Math.min(100, (cur / dur) * 100));
    }
  }, [duration, durationSeconds]);

  const handleEnded = useCallback(() => {
    setIsPlaying(false);
    setProgress(0);
    setCurrentTime(0);
  }, []);

  const cycleSpeed = useCallback(() => {
    const nextSpeed = playbackSpeed === '1x' ? '1.5x' : playbackSpeed === '1.5x' ? '2x' : '1x';
    setPlaybackSpeed(nextSpeed);
    if (audioRef.current) {
      audioRef.current.playbackRate = nextSpeed === '1.5x' ? 1.5 : nextSpeed === '2x' ? 2 : 1;
    }
  }, [playbackSpeed]);

  const seekToPercent = useCallback(
    (percent: number) => {
      const audioEl = audioRef.current;
      if (!audioEl) return;
      const effectiveDur = isFinite(duration) && duration > 0
        ? duration
        : (audioEl && typeof audioEl.duration === 'number' && isFinite(audioEl.duration) && audioEl.duration > 0
          ? audioEl.duration
          : (typeof durationSeconds === 'number' && isFinite(durationSeconds) && durationSeconds > 0 ? durationSeconds : 0));

      if (effectiveDur > 0) {
        const clampedPercent = Math.max(0, Math.min(100, percent));
        const seekTime = (clampedPercent / 100) * effectiveDur;
        audioEl.currentTime = seekTime;
        setCurrentTime(seekTime);
        setProgress(clampedPercent);
      }
    },
    [duration, durationSeconds]
  );

  const seekTo = useCallback(
    (percentOrSec: number, isSeconds: boolean = false) => {
      if (isSeconds) {
        const audioEl = audioRef.current;
        if (!audioEl) return;
        const effectiveDur = isFinite(duration) && duration > 0
          ? duration
          : (audioEl && typeof audioEl.duration === 'number' && isFinite(audioEl.duration) && audioEl.duration > 0
            ? audioEl.duration
            : (typeof durationSeconds === 'number' && isFinite(durationSeconds) && durationSeconds > 0 ? durationSeconds : 0));
        const seekTime = Math.max(0, Math.min(effectiveDur || percentOrSec, percentOrSec));
        audioEl.currentTime = seekTime;
        setCurrentTime(seekTime);
        if (effectiveDur > 0) {
          setProgress((seekTime / effectiveDur) * 100);
        }
      } else {
        seekToPercent(percentOrSec);
      }
    },
    [seekToPercent, duration, durationSeconds]
  );

  const displayTimer = isPlaying
    ? formatAudioTimer(currentTime, duration || durationSeconds)
    : formatAudioTimer(duration || durationSeconds, duration || durationSeconds);

  return {
    isPlaying,
    progress,
    currentTime,
    duration,
    playbackSpeed,
    displayTimer,
    audioRef,
    togglePlay,
    seekTo,
    seekToPercent,
    cycleSpeed,
    handleTimeUpdate,
    handleLoadedMetadata,
    handleEnded,
  };
}

// ---------------------------------------------------------------------
// 4. Unified Hook: useAudio (Sir Trilok's Common Component Architecture)
// ---------------------------------------------------------------------
export type UseAudioOptions = UseVoiceRecorderOptions;

export interface UseAudioReturn {
  // Recorder states and actions
  isRecordingVoice: boolean;
  recordingSeconds: number;
  formattedRecordingTime: string;
  isUploadingAudio: boolean;
  isLocked: boolean;
  slideOffset: number;
  isCancelHovered: boolean;
  hintMessage: string | null;
  startVoiceRecording: (locked?: boolean) => Promise<void>;
  cancelVoiceRecording: () => void;
  sendVoiceRecording: () => Promise<void>;
  stopAndSendVoiceRecording: (minDurationMs?: number) => Promise<void>;
  lockVoiceRecording: () => void;
  handleSendVoiceNote: (audioFileOrDuration: File | number, durationSeconds?: number, customReplyToId?: string) => Promise<void>;
  setIsRecordingVoice: (recording: boolean) => void;
  // Sub-hooks
  recorder: UseVoiceRecorderReturn;
}

export function useAudio(options: UseAudioOptions = {}): UseAudioReturn {
  const recorder = useVoiceRecorder(options);

  const setIsRecordingVoice = useCallback(
    (recording: boolean) => {
      if (recording) {
        recorder.startRecording(true);
      } else {
        recorder.cancelRecording();
      }
    },
    [recorder]
  );

  return {
    isRecordingVoice: recorder.isRecording,
    recordingSeconds: recorder.seconds,
    formattedRecordingTime: recorder.formattedTime,
    isUploadingAudio: recorder.isUploading,
    isLocked: recorder.isLocked,
    slideOffset: recorder.slideOffset,
    isCancelHovered: recorder.isCancelHovered,
    hintMessage: recorder.hintMessage,
    startVoiceRecording: recorder.startRecording,
    cancelVoiceRecording: recorder.cancelRecording,
    sendVoiceRecording: recorder.sendRecording,
    stopAndSendVoiceRecording: recorder.stopAndSend,
    lockVoiceRecording: recorder.lockRecording,
    handleSendVoiceNote: recorder.handleSendVoiceNote,
    setIsRecordingVoice,
    recorder,
  };
}
