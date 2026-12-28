const paths = {
  closer: '<circle cx="10" cy="10" r="7"/><path d="M15 15l6 6M7 10h6M10 7v6"/>',
  farther: '<circle cx="10" cy="10" r="7"/><path d="M15 15l6 6M7 10h6"/>',
  spin: '<path d="M9 18c-4.2-.6-7-2.5-7-5.5C2 9.4 6.3 7 12 7s10 2.4 10 5.5c0 2.6-3.1 4.8-8 5.4M16.5 14.7 13 18l3.5 3.1"/><path d="M12 3v8"/>',
  door: '<path d="M3 21h18M5 21V4h11v17M5 4l8-2v20l-8-1m5-9v1M16 6h3v15"/>',
  exit: '<path d="M13 4H4v16h9M9 12h12m-4.5-4.5L21 12l-4.5 4.5"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.75"/><path d="M16 16l5 5"/>',
  swap: '<path d="M3 8h17m-5-5 5 5-5 5M21 16H4m5 5-5-5 5-5"/>',
  layers: '<path d="M2 7l10-5 10 5-10 5L2 7zm0 5 10 5 10-5M2 17l10 5 10-5"/>',
  campus: '<path d="m2 8 10-5 10 5H2Zm0 13h20M4 18h16M6 11v6m4-6v6m4-6v6m4-6v6"/>',
  ruler: '<path d="M3 15 15 3l6 6L9 21l-6-6Zm3-3 3 3m0-6 1.7 1.7M12 6l3 3"/>',
  clear: '<path d="M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7"/>',
  camera:
    '<path d="M4 6h3l2-3h6l2 3h3q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V8q0-2 2-2Z"/><circle cx="12" cy="13" r="4"/>',
  external: '<path d="M14 4h6v6M20 4l-9 9M10 5H5q-1 0-1 1v13q0 1 1 1h13q1 0 1-1v-5"/>',
  scan: '<path d="M4 8V4h4m8 0h4v4m0 8v4h-4m-8 0H4v-4m8-13v18M2 12h5m9 0h.5M16 8h.5m-.5 8h.5m3-4h.5"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.1 0l3.5-3.5a5 5 0 0 0-7.1-7.1l-2 2m2.5 6.5a5 5 0 0 0-7.1 0l-3.5 3.5a5 5 0 0 0 7.1 7.1l2-2"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  Local: '<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
  history: '<path d="M3 5v5h5M3.4 10A9 9 0 1 1 5 18m7-11v5l4 2"/>',
  aerial: '<path d="m12 2 9 5v10l-9 5-9-5V7l9-5Zm0 20V12L3 7m9 5 9-5"/>',
  plus: '<path d="M5 12h14M12 5v14"/>',
  minus: '<path d="M5 12h14"/>',
  fit: '<path d="M3 9V4h5m8 0h5v5M3 15v5h5m8 0h5v-5"/><circle cx="12" cy="12" r="3"/>',
  walk: '<circle cx="13.5" cy="4" r="2"/><path d="m6 12 2-4 5-1.2 3 4.1 4 1M12 8l-2 6-5 7m5-7 5 2 1.7 5"/>',
  forward: '<path d="M4 12h16M13 5l7 7-7 7"/>',
  back: '<path d="M20 12H4M10 5l-7 7 7 7"/>',

  user: '<circle cx="12" cy="7.5" r="4"/><path d="M4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2"/>',
  map: '<path d="M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6-14v16"/>',
  settings:
    '<circle cx="12" cy="12" r="3.3"/><path d="m10 2-.6 2.1-2.2 1.3L5 4.9 2.8 8.6l1.5 1.7v3.4l-1.5 1.7L5 19l2.2-.5 2.2 1.3L10 22h4l.6-2.2 2.2-1.3 2.2.5 2.2-3.6-1.5-1.7v-3.4l1.5-1.7L19 5l-2.2.4-2.2-1.3L14 2Z"/>',
  pin: '<path d="M20 10c0 5-8 12-8 12s-8-7-8-12a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.75"/>',
  muted: '<path d="M3 9h4l5-5v16l-5-5H3ZM16 10l5 5m0-5-5 5"/>',
  audio: '<path d="M3 9h4l5-5v16l-5-5H3ZM16 8q4 4 0 8m3-11q6 7 0 14"/>',
  left: '<path d="m14.5 6-6 6 6 6"/>',
  right: '<path d="m9.5 6 6 6-6 6"/>',
  up: '<path d="M12 21V4M5 11l7-7 7 7"/>',
  close: '<path d="M6 6l12 12M6 18 18 6"/>',
  collapse: '<path d="M11 20v-7H4M20 11h-7V4M5 19l6-6m8-8-6 6"/>',
  expand: '<path d="M4 13v7h7M13 4h7v7M4 20l6-6m10-10-6 6"/>',
  pause: '<path d="M8 5v14M16 5v14" stroke-width="5" stroke-linecap="round"/>',
  chart: '<path d="M3 3v17h18M5 12c4 0 3-6 6-6s2 10 5 10 2-6 5-6"/>',
  play: '<path d="M6 4q0-2 2-1l13 8q1 1 0 2L8 21q-2 1-2-1Z" fill="currentColor" stroke="none"/>',
  mouse: '<rect x="5" y="2" width="14" height="20" rx="7"/><path d="M12 6v4"/>',
  Cloudy:
    '<path d="M6.5 18.5a4.75 4.75 0 1 1 .33-9.49A6.25 6.25 0 0 1 19 10.95a3.82 3.82 0 0 1-.7 7.55H6.5Z"/><path d="M6.8 9.05a4.6 4.6 0 0 1 3.5 1.68"/>',
  Day: '<circle cx="12" cy="12" r="4.5"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
  Night: '<path d="M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12Z"/>',
  Dusk: '<path d="M2 16h20M6 20h12M5 12a8 8 0 0 1 7-9 6 6 0 0 0 6 8M18 3v4m-2-2h4M9 12h11"/>',
  Sunset: '<path d="M2 17h20m-17 4h14M6 14a6 6 0 0 1 12 0M2 8l2 1m16 0 2-1M12 2v3"/>',
  run: '<circle cx="16" cy="4" r="2"/><path d="m6 11 3-4 5 1 3 4h4m-8-4-3 6 5 2v6m-5-8-3 5H2"/>',
  route:
    '<circle cx="5" cy="18" r="2.5"/><circle cx="19" cy="6" r="2.5"/><path d="M7.5 18H18a3 3 0 0 0 0-6H6a3 3 0 0 1 0-6h10"/>',
}
export const icon = (name) =>
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
  paths[name] +
  '</svg>'
