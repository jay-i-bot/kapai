import { useState, useEffect } from 'react';
import type { Settings } from '../types';

const STORAGE_KEY = 'balatro.settings';

const DEFAULT_SETTINGS: Settings = {
  bgmVolume: 50,
  sfxVolume: 70,
  animSpeed: 'normal',
  showFormulaPreview: true,
};

export function useSettings() {
  const [settings, setSettings] = useState<Settings>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return { ...DEFAULT_SETTINGS, ...JSON.parse(saved) };
      }
    } catch {
      // ignore parse errors
    }
    return DEFAULT_SETTINGS;
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  }, [settings]);

  function updateSettings(patch: Partial<Settings>) {
    setSettings(prev => ({ ...prev, ...patch }));
  }

  // Returns multiplier for animation durations (higher = slower)
  function getAnimMultiplier(): number {
    switch (settings.animSpeed) {
      case 'slow': return 1.5;
      case 'fast': return 0.6;
      default: return 1.0;
    }
  }

  return { settings, updateSettings, getAnimMultiplier };
}
