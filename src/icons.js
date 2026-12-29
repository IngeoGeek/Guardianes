const paths = {
  play: '<path d="M6 4.3c0-1 1-1.5 1.9-1l12 7.7q1.3.95 0 2l-12 7.7q-1.9 1-1.9-1Z" fill="currentColor" />',
  book: '<path d="M12 6Q8 3 2 4.5v14Q8 17 12 20q4-3 10-1.5v-14Q16 3 12 6v14M6 9l2 .4m-2 3 2 .4m8-3.4 2-.4m-2 3.8 2-.4"/>',
  file: '<path d="M4 3h13l4 4v14H3V4zM8 3v6h8V3M7 21v-8h10v8"/>',
  gear: '<path d="M10 2h4l.8 2.7 2.5 1.4 2.7-.6 2 3.4-2 2v2.2l2 2-2 3.4-2.7-.6-2.5 1.4L14 22h-4l-.8-2.7-2.5-1.4-2.7.6-2-3.4 2-2v-2.2l-2-2 2-3.4 2.7.6 2.5-1.4Z"/><circle cx="12" cy="12" r="3.5"/>',
  speaker: '<path d="m3 9 4 0 5-5v16l-5-5H3zm13-1q4 4 0 8m3-11q7 7 0 14"/>',
  muted: '<path d="m3 9 4 0 5-5v16l-5-5H3zm13 0 6 6m-6 0 6-6"/>',
  full: '<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M3 15v5h18v-5"/>',
  x: '<path d="m5 5 14 14M19 5 5 19"/>',
  plus: '<path d="M12 4v16m8-8H4"/>',
  map: '<path d="m2 6 7-3 6 3 7-3v15l-7 3-6-3-7 3zm7-3v15m6-12v15"/>',
  bag: '<path d="M5 20V10q0-5 5-5h4q5 0 5 5v10q0 1-1 1H6q-1 0-1-1zM9 5V2h6v3M8 21v-7h8v7M8 10h8"/>',
  pause: '<path stroke-width="4" d="M8 5v14m8-14v14"/>',
  paw: '<g fill="currentColor" stroke="none"><ellipse cx="4" cy="10" rx="2.4" ry="3.1"/><ellipse cx="20" cy="10" rx="2.4" ry="3.1"/><ellipse cx="9" cy="6" rx="2.4" ry="3.5"/><ellipse cx="15" cy="6" rx="2.4" ry="3.5"/><path d="M12 11c-4 0-8 5-7 8s5 1 7 1 6 2 7-1-3-8-7-8"/></g>',
  bolt: '<path fill="currentColor" d="M14 2 4 14h7l-1 8L21 9h-8z"/>',
  aim: '<circle cx="12" cy="12" r="7"/><path d="M12 2v5m0 10v5M2 12h5m10 0h5"/>',
  jump: '<path d="m5 11 7-7 7 7m-7-7v13M5 21h14" stroke-width="2.7"/>',
  check: '<path stroke-width="3" d="m4 12 5 5L21 5"/>',
  right: '<path d="m9 5 7 7-7 7"/>',
  back: '<path d="M20 12H4m6-7-7 7 7 7"/>',
  controller:
    '<path d="M6 6h12c3 0 6 12 3 13-2 1-4-4-6-4H9c-2 0-4 5-6 4C0 18 3 6 6 6ZM6 10.5h4M8 8.5v4m7-.5h.1m2-2.5h.1"/>',
  trash: '<path d="M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15m-8 4v7m4-7v7"/>',
  star: '<path fill="currentColor" d="M12 1q1 10 10 11-9 1-10 11Q11 13 2 12 11 11 12 1Z"/>',
  home: '<path d="M3 10 12 2l9 8v11h-6v-8H9v8H3Z"/>',
  coin: '<circle fill="#e59420" stroke="#ffe28a" cx="12" cy="12" r="10"/><path fill="#fff4a0" stroke="#ffdb4d" d="m12 5 4 7-4 7-4-7Z"/>',
  heart: '<path fill="#ff6669" stroke="#ffe0ca" d="M12 21C-7 10 6-2 12 7c6-9 19 3 0 14Z"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 11v6m0-10v.1"/>',
  compass: '<circle cx="12" cy="12" r="10"/><path d="m17 7-3 7-7 3 3-7z"/>',
};
export const ic = (k) =>
  `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.86" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[k] || ''}</svg>`;
export const button = (id, label, icon = '', cl = 'btn') =>
  `<button data-act="${id}" class="${cl}" aria-label="${label}" title="${label}">${ic(icon)}${cl.includes('round') ? '' : '<span>' + label + '</span>'}</button>`.replace(
    ic(''),
    ''
  );
export const orb = (id, label, icon) => button(id, label, icon, 'round');
export const face = (id) => `<i class="face ${id}"></i>`;
