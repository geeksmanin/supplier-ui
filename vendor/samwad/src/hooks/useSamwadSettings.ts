import { useState, useEffect, useCallback, useMemo } from 'react';
import { getCurrentUser } from '@geeksman/core-ui';

export type SamwadFontSize = 'small' | 'normal' | 'large' | 'xlarge';
export type SamwadFontFamily = 'system' | 'modern' | 'compact' | 'monospace';

export interface SamwadDisplaySettings {
  fontSize: SamwadFontSize;
  fontFamily: SamwadFontFamily;
}

export const DEFAULT_SAMWAD_SETTINGS: SamwadDisplaySettings = {
  fontSize: 'normal',
  fontFamily: 'system',
};

export const FONT_SIZE_MAP: Record<SamwadFontSize, number> = {
  small: 12.5,
  normal: 14,
  large: 16,
  xlarge: 18,
};

export const FONT_FAMILY_MAP: Record<SamwadFontFamily, string> = {
  system: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
  modern: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  compact: '"SF Compact Text", -apple-system, BlinkMacSystemFont, "Roboto Condensed", sans-serif',
  monospace: '"SF Mono", "Roboto Mono", Menlo, Consolas, Monaco, monospace',
};

function getStorageKey(): string {
  const user = getCurrentUser();
  const userId = user?.userId || localStorage.getItem('user_id') || 'default';
  return `samwad_settings_${userId}`;
}

export function applySamwadCssVariables(settings: SamwadDisplaySettings) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const sizePx = FONT_SIZE_MAP[settings.fontSize] || 14;
  const familyCss = FONT_FAMILY_MAP[settings.fontFamily] || FONT_FAMILY_MAP.system;

  root.style.setProperty('--samwad-font-size', `${sizePx}px`);
  root.style.setProperty('--samwad-font-family', familyCss);
  root.style.setProperty('--samwad-line-height', settings.fontSize === 'small' ? '1.4' : '1.45');
}

export function useSamwadSettings() {
  const [settings, setSettings] = useState<SamwadDisplaySettings>(() => {
    if (typeof window === 'undefined') return DEFAULT_SAMWAD_SETTINGS;
    try {
      const saved = localStorage.getItem(getStorageKey());
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          fontSize: parsed.fontSize || DEFAULT_SAMWAD_SETTINGS.fontSize,
          fontFamily: parsed.fontFamily || DEFAULT_SAMWAD_SETTINGS.fontFamily,
        };
      }
    } catch {
      // fallback
    }
    return DEFAULT_SAMWAD_SETTINGS;
  });

  // Apply CSS variables whenever settings change
  useEffect(() => {
    applySamwadCssVariables(settings);
  }, [settings]);

  const updateSettings = useCallback((updates: Partial<SamwadDisplaySettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...updates };
      try {
        localStorage.setItem(getStorageKey(), JSON.stringify(next));
      } catch (e) {
        console.warn('Failed to save samwad settings to localStorage:', e);
      }
      applySamwadCssVariables(next);
      return next;
    });
  }, []);

  const resetDefaults = useCallback(() => {
    setSettings(DEFAULT_SAMWAD_SETTINGS);
    try {
      localStorage.setItem(getStorageKey(), JSON.stringify(DEFAULT_SAMWAD_SETTINGS));
    } catch (e) {
      console.warn('Failed to reset samwad settings:', e);
    }
    applySamwadCssVariables(DEFAULT_SAMWAD_SETTINGS);
  }, []);

  const activeFontSizePx = useMemo(() => FONT_SIZE_MAP[settings.fontSize] || 14, [settings.fontSize]);
  const activeFontFamilyCss = useMemo(() => FONT_FAMILY_MAP[settings.fontFamily] || FONT_FAMILY_MAP.system, [settings.fontFamily]);

  return {
    settings,
    updateSettings,
    resetDefaults,
    activeFontSizePx,
    activeFontFamilyCss,
  };
}
