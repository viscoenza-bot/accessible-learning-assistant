import { useEffect, useState } from 'react';

// Display settings are stored on this device only. They contain no notes.
const KEY = 'ala-settings';

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

const prefersMoreContrast = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-contrast: more)').matches;

const DEFAULTS = { textSize: '1', contrast: false, spacing: false, reduceMotion: false };

function load() {
  const base = { ...DEFAULTS, reduceMotion: prefersReducedMotion(), contrast: prefersMoreContrast() };
  try {
    return { ...base, ...JSON.parse(localStorage.getItem(KEY) || '{}') };
  } catch {
    return base;
  }
}

export function useSettings() {
  const [settings, setSettings] = useState(load);

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--text-scale', settings.textSize);
    root.dataset.contrast = settings.contrast ? 'high' : 'normal';
    root.dataset.spacing = settings.spacing ? 'wide' : 'normal';
    root.dataset.motion = settings.reduceMotion ? 'reduce' : 'full';
    try {
      localStorage.setItem(KEY, JSON.stringify(settings));
    } catch {
      /* storage may be blocked; settings still work for this visit */
    }
  }, [settings]);

  const update = (patch) => setSettings((prev) => ({ ...prev, ...patch }));
  return [settings, update];
}
