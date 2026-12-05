import { useEffect, useRef, useState } from 'react';
import { LogoIcon, SettingsIcon } from './Icons.jsx';

const SIZES = [
  { value: '1', label: 'Default' },
  { value: '1.2', label: 'Large' },
  { value: '1.4', label: 'Larger' },
  { value: '1.65', label: 'Largest' },
];

export default function Header({ settings, onChange, onHome }) {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef(null);
  const panelRef = useRef(null);

  useEffect(() => {
    if (open) panelRef.current?.querySelector('input')?.focus();
  }, [open]);

  function close() {
    setOpen(false);
    buttonRef.current?.focus();
  }

  return (
    <header className="site-header">
      <div className="header-inner">
        <a
          href="/"
          className="brand"
          onClick={(e) => {
            e.preventDefault();
            onHome();
          }}
        >
          <LogoIcon />
          <span>
            <span className="app-name">Accessible Learning Assistant</span>
            <span className="visually-hidden">, go to home page</span>
            <span className="tagline">Clear, visual study tools from your class notes</span>
          </span>
        </a>
        <button
          ref={buttonRef}
          type="button"
          className="btn btn-secondary"
          aria-expanded={open}
          aria-controls="settings-panel"
          onClick={() => setOpen((o) => !o)}
        >
          <SettingsIcon /> Display settings
        </button>
      </div>

      <div
        id="settings-panel"
        ref={panelRef}
        className="settings-panel"
        hidden={!open}
        role="region"
        aria-label="Display settings"
        onKeyDown={(e) => e.key === 'Escape' && close()}
      >
        <fieldset className="setting-group">
          <legend>Text size</legend>
          <div className="segmented">
            {SIZES.map((s) => (
              <label key={s.value} className="segment">
                <input
                  type="radio"
                  name="text-size"
                  value={s.value}
                  checked={settings.textSize === s.value}
                  onChange={() => onChange({ textSize: s.value })}
                />
                <span>{s.label}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="setting-group">
          <legend>Reading comfort</legend>
          <label className="check">
            <input type="checkbox" checked={settings.contrast} onChange={(e) => onChange({ contrast: e.target.checked })} />
            <span>High contrast colors</span>
          </label>
          <label className="check">
            <input type="checkbox" checked={settings.spacing} onChange={(e) => onChange({ spacing: e.target.checked })} />
            <span>Extra space between lines, words and letters</span>
          </label>
          <label className="check">
            <input type="checkbox" checked={settings.reduceMotion} onChange={(e) => onChange({ reduceMotion: e.target.checked })} />
            <span>Reduce motion (no animations)</span>
          </label>
        </fieldset>

        <p className="hint">These settings are saved in this browser only.</p>
        <button type="button" className="btn btn-primary" onClick={close}>
          Done
        </button>
      </div>
    </header>
  );
}
