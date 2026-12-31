import React from 'react';

export interface SamwadAppLoaderProps {
  fullscreen?: boolean;
  appName?: string;
  tagline?: string;
  statusMessage?: string;
  statusList?: string[];
  theme?: 'green' | 'cosmic' | 'light' | 'dark';
  backgroundColor?: string;
  minHeight?: string | number;
  scale?: number;
  style?: React.CSSProperties;
}

export interface SamwadParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  scatterX: number;
  scatterY: number;
  targetX: number;
  targetY: number;
  radius: number;
  color: string;
  alpha: number;
  baseAlpha: number;
  pulseSpeed: number;
  pulsePhase: number;
  isShape: boolean;
  group?: 'blue' | 'green' | 'white' | 'wordmark';
}

export const DEFAULT_SAMWAD_STATUS_LIST = [
  'Connecting to Samvad Realtime Mesh...',
  'Verifying session encryption keys...',
  'Synchronizing conversation threads...',
  'Restoring offline IndexedDB cache...',
  'Live chat ready',
];
