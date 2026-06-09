// Small inline icon set (stroke-based, currentColor) used across the UI.
const base = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
}

export const IconMove = (p) => (
  <svg {...base} {...p}><path d="M12 3v18M3 12h18M12 3l-3 3M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3" /></svg>
)
export const IconRun = (p) => (
  <svg {...base} {...p}><path d="M13 4a1.5 1.5 0 1 0 0-.01M7 21l3-5 2-3 3 2 1 5M4 13l3-3 5 1 2 3" /><path d="M16 8l3-1" /></svg>
)
export const IconCollide = (p) => (
  <svg {...base} {...p}><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6.5 6.5l2.5 2.5M15 15l2.5 2.5M17.5 6.5L15 9M9 15l-2.5 2.5" /><circle cx="12" cy="12" r="2.5" /></svg>
)
export const IconMorph = (p) => (
  <svg {...base} {...p}><circle cx="9" cy="9" r="4" /><path d="M14.5 8.5a4 4 0 1 1-3 6.9" /><path d="M3 14.5l2 2 2.5-2.5" /></svg>
)
export const IconCamera = (p) => (
  <svg {...base} {...p}><rect x="3" y="7" width="14" height="11" rx="2" /><path d="M17 10l4-2v8l-4-2" /><circle cx="9.5" cy="12.5" r="2.5" /></svg>
)
export const IconGitHub = (p) => (
  <svg viewBox="0 0 24 24" fill="currentColor" {...p}><path d="M12 .5C5.37.5 0 5.78 0 12.29c0 5.21 3.44 9.63 8.2 11.19.6.11.82-.25.82-.57 0-.28-.01-1.02-.02-2-3.34.71-4.04-1.58-4.04-1.58-.55-1.36-1.33-1.73-1.33-1.73-1.09-.73.08-.71.08-.71 1.2.08 1.84 1.22 1.84 1.22 1.07 1.8 2.81 1.28 3.49.98.11-.76.42-1.28.76-1.57-2.67-.3-5.47-1.31-5.47-5.83 0-1.29.47-2.34 1.23-3.17-.12-.3-.53-1.52.12-3.16 0 0 1-.32 3.3 1.21a11.6 11.6 0 0 1 6 0C17.3 4.6 18.3 4.92 18.3 4.92c.65 1.64.24 2.86.12 3.16.77.83 1.23 1.88 1.23 3.17 0 4.53-2.81 5.52-5.49 5.81.43.37.81 1.1.81 2.22 0 1.6-.01 2.9-.01 3.29 0 .32.21.69.83.57A12.04 12.04 0 0 0 24 12.29C24 5.78 18.63.5 12 .5Z" /></svg>
)
export const IconExternal = (p) => (
  <svg {...base} {...p}><path d="M7 17L17 7M9 7h8v8" /></svg>
)
export const IconReact = (p) => (
  <svg {...base} {...p}><circle cx="12" cy="12" r="1.6" /><ellipse cx="12" cy="12" rx="10" ry="4" /><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)" /><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)" /></svg>
)
export const IconSpark = (p) => (
  <svg {...base} {...p}><path d="M12 3v4M12 17v4M3 12h4M17 12h4" /><path d="M12 8l1.3 2.7L16 12l-2.7 1.3L12 16l-1.3-2.7L8 12l2.7-1.3z" /></svg>
)
export const IconKeyboard = (p) => (
  <svg {...base} {...p}><rect x="2" y="6" width="20" height="12" rx="2" /><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M8 14h8" /></svg>
)
export const IconAccessibility = (p) => (
  <svg {...base} {...p}><circle cx="12" cy="4.5" r="1.6" /><path d="M4 8h16M12 8v6M12 14l-3 6M12 14l3 6" /></svg>
)
export const IconLayers = (p) => (
  <svg {...base} {...p}><path d="M12 3l9 5-9 5-9-5 9-5zM3 13l9 5 9-5M3 17l9 5 9-5" /></svg>
)
export const IconGamepad = (p) => (
  <svg {...base} {...p}><path d="M6 9v4M4 11h4M15 10h.01M18 12h.01" /><rect x="2" y="6" width="20" height="12" rx="5" /></svg>
)
