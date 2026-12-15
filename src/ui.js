const paths = {
  lock: '<path d="M6.5 11V8a5.5 5.5 0 0 1 11 0v3"/><rect x="3" y="10" width="18" height="13" rx="3" fill="currentColor" stroke="none"/><circle cx="12" cy="15.5" r="2" fill="#14396f" stroke="none"/><path d="M12 16v3" stroke="#14396f" stroke-width="2"/>',
  openLock:
    '<path d="M7 11V7a5 5 0 0 1 10 0"/><rect x="3" y="10" width="18" height="13" rx="3" fill="currentColor" stroke="none"/><path d="m9 16 2 2 4-4" stroke="#14396f" stroke-width="2"/>',
  sound: '<path d="M3 9h4l5-4v14l-5-4H3z" fill="currentColor"/><path d="M16 8q4 4 0 8m3-11q7 7 0 14"/>',
  mute: '<path d="M3 9h4l5-4v14l-5-4H3z" fill="currentColor"/><path d="m16 9 6 6m0-6-6 6"/>',
  install: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v2q0 3 3 3h10q3 0 3-3v-2"/>',
  play: '<path d="M5 4Q5 1 8 2.6L21 10q3 2 0 4L8 21.4Q5 23 5 20Z" fill="currentColor" stroke-width="1.5"/>',
  worlds:
    '<g fill="currentColor" stroke="none"><rect x="2" y="2" width="9" height="9" rx="2.5"/><rect x="13" y="2" width="9" height="9" rx="2.5"/><rect x="2" y="13" width="9" height="9" rx="2.5"/><rect x="13" y="13" width="9" height="9" rx="2.5"/></g>',
  pause: '<path d="M8 5v14m8-14v14" stroke-width="5"/>',
  home: '<path d="M3 11 12 3l9 8v10h-6v-7H9v7H3z" fill="currentColor"/>',
  again: '<path d="M4 10a8.3 8.3 0 1 1 .6 6M4 4v6h6"/>',
  back: '<path d="m11 4-8 8 8 8m-8-8h18"/>',
  close: '<path d="m5 5 14 14M19 5 5 19"/>',
  check: '<path d="m4 13 5 5L20 6"/>',
  flag: '<path d="M5 21V4m0 1c5-6 9 4 15-1v10c-5 5-10-5-15 1" fill="currentColor"/>',
  move: '<path d="M2 12h20M7 7l-5 5 5 5m10-10 5 5-5 5"/>',
  jump: '<path d="M12 22V3m-7 7 7-7 7 7"/>',
  star: '<path d="m12 2 3.1 6.5 7 1-5.1 5 .999 7-6-3.4-6.3 3.4 1.2-7-5-5 7-1Z" fill="#ffad11" stroke="#ef7300" stroke-width="2"/><path d="m12 1 3 6.5 7 1-5 5 1.1 6.6-6.1-3.3-6.1 3.3 1.1-6.6-5-5 7-1Z" fill="#ffde25" stroke="#fff1a4" stroke-width="1"/><path d="m12 3-1.5 7-6-1 5-.9Z" fill="white" stroke="none"/>',
  paw: '<g fill="#ff9cc9" stroke="#fff" stroke-width=".95"><ellipse cx="4" cy="10" rx="2.8" ry="3.4"/><ellipse cx="9" cy="5.5" rx="2.75" ry="3.6"/><ellipse cx="15.6" cy="5.5" rx="2.75" ry="3.6"/><ellipse cx="20.4" cy="10.8" rx="2.7" ry="3.4"/><path d="M6 15Q12 6 18 15C24 23 16 23 12 21S0 23 6 15Z"/></g>',
}
export function icon(name) {
  return (
    '<svg aria-hidden="true" class="i ' +
    name +
    '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linejoin="round" stroke-linecap="round">' +
    paths[name] +
    '</svg>'
  )
}
export function button(action, label, symbol, style = 'round') {
  return (
    '<button type="button" class="' +
    style +
    '" data-do="' +
    action +
    '" aria-label="' +
    label +
    '" title="' +
    label +
    '">' +
    icon(symbol) +
    (style === 'round' ? '' : '<span>' + label + '</span>') +
    '</button>'
  )
}
export function score(stars, pets) {
  return (
    '<div class="score"><span>' +
    icon('star') +
    '<b id="stars">' +
    stars +
    '</b></span><span>' +
    icon('paw') +
    '<b id="pets">' +
    pets +
    '</b></span></div>'
  )
}
