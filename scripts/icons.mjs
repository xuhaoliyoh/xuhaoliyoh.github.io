const paths = {
  search: '<circle cx="10.6" cy="10.6" r="7.6"/><path d="m16.5 16.5 5 5"/>',
  moon: '<path d="M20.9 13.35A9 9 0 0 1 10.65 3.1 9.05 9.05 0 1 0 20.9 13.35Z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 1v2m0 18v2M1 12h2m18 0h2M4.2 4.2l1.5 1.5m12.6 12.6 1.5 1.5m0-15.6-1.5 1.5M5.7 18.3l-1.5 1.5"/>',
  arrow: '<path d="M4 12h16m-7-7 7 7-7 7"/>',
  close: '<path d="m5 5 14 14M5 19 19 5"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7.5 3v4m9-4v4M3 10h18"/>',
  tag: '<path d="M3 4a1 1 0 0 1 1-1h8l9 9a1.8 1.8 0 0 1 0 2.5L14.5 21a1.8 1.8 0 0 1-2.5 0l-9-9Z"/><circle cx="8.25" cy="8.25" r="1.4"/>',
  rss: '<circle cx="5" cy="19" r="1.5" fill="currentColor"/><path d="M4 11a9 9 0 0 1 9 9M4 4a16 16 0 0 1 16 16" stroke-width="2.4"/>',
  github: '<path stroke="none" fill="currentColor" d="M12 .7a11.55 11.55 0 0 0-3.65 22.5c.58.1.79-.25.79-.56v-2.16c-3.22.7-3.9-1.37-3.9-1.37-.53-1.34-1.29-1.69-1.29-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.04 1.77 2.71 1.26 3.37.96.1-.75.41-1.26.74-1.55-2.57-.29-5.27-1.29-5.27-5.72 0-1.27.45-2.3 1.19-3.11-.12-.29-.51-1.47.11-3.07 0 0 .97-.31 3.18 1.19a11.02 11.02 0 0 1 5.78 0c2.2-1.5 3.18-1.19 3.18-1.19.62 1.6.23 2.78.11 3.07a4.5 4.5 0 0 1 1.19 3.11c0 4.44-2.7 5.42-5.28 5.71.42.36.79 1.08.79 2.18v3.15c0 .31.21.67.79.56A11.55 11.55 0 0 0 12 .7Z"/>',
}
export const icon = key => `<svg aria-hidden="true" class="icon ${key}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round" stroke-linecap="round">${paths[key]}</svg>`
