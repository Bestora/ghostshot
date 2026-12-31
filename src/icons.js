const paths = {
  pad: 'M3 5h14v1h1v2h1v4h1v4h-1v1h-3v-1h-1v-1h-1v-1H6v1H5v1H4v1H1v-1H0v-4h1V8h1V6h1z M5 7v2H3v2h2v2h2v-2h2V9H7V7z M12 10v2h2v-2z M15 8v2h2V8z',
  keys: 'M0 4h20v13H0zM2 6v2h2V6zM5 6v2h2V6zM8 6v2h2V6zM11 6v2h2V6zM14 6v2h4V6zM2 9v2h3V9zM6 9v2h2V9zM9 9v2h2V9zM12 9v2h2V9zM15 9v2h3V9zM5 13v2h10v-2z',
  audio:
    'M1 7h4V6h1V5h1V4h1V3h2v14H8v-1H7v-1H6v-1H5v-1H1zM12 7h2v1h1v4h-1v1h-2v-2h1V9h-1zM15 4h2v1h1v2h1v6h-1v2h-1v1h-2v-2h1v-2h1V8h-1V6h-1z',
  muted:
    'M1 7h4V6h1V5h1V4h1V3h2v14H8v-1H7v-1H6v-1H5v-1H1zM12 7h2v1h1v1h1V8h1V7h2v2h-1v2h1v2h-2v-1h-1v-1h-1v1h-1v1h-2v-2h1V9h-1z',
  screen: 'M2 2h6v2H4v4H2zM12 2h6v6h-2V4h-4zM2 12h2v4h4v2H2zM16 12h2v6h-6v-2h4z',
  settings:
    'M8 1h4v3h2V3h2v1h1v2h-1v2h3v4h-3v2h1v2h-1v1h-2v-1h-2v3H8v-3H6v1H4v-1H3v-2h1v-2H1V8h3V6H3V4h1V3h2v1h2zM8 6v1H7v1H6v4h1v1h1v1h4v-1h1v-1h1V8h-1V7h-1V6z',
  book: 'M1 4h2V3h6v1h2V3h6v1h2v13h-8v1H9v-1H1zM3 5v10h6V6H8V5zM11 6v9h6V5h-5v1z',
  bot: 'M9 1h2v4h6v2h1v2h2v5h-2v2h-2v1H4v-1H2v-2H0V9h2V7h1V5h6zM5 9v4h3V9zM12 9v4h3V9z',
  play: 'M4 2h2v1h2v1h2v1h2v1h2v1h2v1h2v4h-2v1h-2v1h-2v1h-2v1H8v1H6v1H4z',
  pause: 'M4 3h4v14H4zM12 3h4v14h-4z',
}
export const icon = (k) =>
  `<svg class="icon" viewBox="0 0 20 20" fill="currentColor" fill-rule="evenodd" aria-hidden="true"><path d="${paths[k]}"/></svg>`
