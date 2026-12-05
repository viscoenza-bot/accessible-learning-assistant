// Simple decorative icons. Every icon is aria-hidden because a text label always sits next to it.
const base = {
  width: '1.25em',
  height: '1.25em',
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
  focusable: 'false',
};

export const SummaryIcon = () => (
  <svg {...base}><path d="M4 6h16M4 12h10M4 18h7" /></svg>
);
export const MapIcon = () => (
  <svg {...base}><circle cx="12" cy="5" r="2.5" /><circle cx="5" cy="19" r="2.5" /><circle cx="19" cy="19" r="2.5" /><path d="M11 7.2 6.2 16.8M13 7.2l4.8 9.6M7.5 19h9" /></svg>
);
export const VocabIcon = () => (
  <svg {...base}><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z" /><path d="M4 21V5M9 8h6M9 12h4" /></svg>
);
export const CardsIcon = () => (
  <svg {...base}><rect x="3" y="7" width="14" height="13" rx="2" /><path d="M7 7V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-2" /></svg>
);
export const QuizIcon = () => (
  <svg {...base}><circle cx="12" cy="12" r="9" /><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17.5h.01" /></svg>
);
export const UploadIcon = () => (
  <svg {...base}><path d="M12 16V4M7 9l5-5 5 5M4 20h16" /></svg>
);
export const SettingsIcon = () => (
  <svg {...base}><path d="M4 7h10M18 7h2M4 17h4M12 17h8" /><circle cx="16" cy="7" r="2" /><circle cx="10" cy="17" r="2" /></svg>
);
export const CheckIcon = () => (
  <svg {...base}><path d="m5 12 5 5 9-10" /></svg>
);
export const CrossIcon = () => (
  <svg {...base}><path d="M6 6l12 12M18 6 6 18" /></svg>
);
export const SourceIcon = () => (
  <svg {...base}><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" /><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" /></svg>
);
export const LockIcon = () => (
  <svg {...base}><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
);
export const AlertIcon = () => (
  <svg {...base}><path d="M12 3 2 20h20z" /><path d="M12 10v4M12 17h.01" /></svg>
);
export const LogoIcon = () => (
  <svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true" focusable="false">
    <rect width="40" height="40" rx="10" fill="var(--brand)" />
    <g fill="var(--on-brand)">
      <circle cx="20" cy="12" r="5.5" />
      <circle cx="27.6" cy="17.5" r="5.5" />
      <circle cx="24.7" cy="26.5" r="5.5" />
      <circle cx="15.3" cy="26.5" r="5.5" />
      <circle cx="12.4" cy="17.5" r="5.5" />
    </g>
    <circle cx="20" cy="20" r="4.5" fill="#ffd27a" stroke="var(--brand)" strokeWidth="1" />
  </svg>
);
