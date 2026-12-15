// Thin wrapper over the Neutralino globals so the rest of the app never
// touches them directly (and still runs in a plain browser for `npm run dev`).
/* eslint-disable @typescript-eslint/no-explicit-any */
declare const Neutralino: any;
declare const NL_PATH: string;

export const inShell = typeof Neutralino !== 'undefined' && typeof NL_PATH !== 'undefined';

function quit() {
  // Neutralino.app.exit() sometimes leaves the process alive on Linux/GTK
  // (neutralinojs/neutralinojs#434), so force-kill shortly after.
  Neutralino.app.exit().catch(() => {});
  setTimeout(() => Neutralino.app.killProcess().catch(() => {}), 500);
}

export function bootShell() {
  window.addEventListener('unhandledrejection', (e) => {
    const r: any = e.reason;
    console.error('Unhandled promise rejection:', (r && (r.stack || r.message)) || JSON.stringify(r));
  });
  if (!inShell) return;
  Neutralino.init();
  Neutralino.events.on('windowClose', quit);
}

// The window starts hidden (neutralino.config.json) to avoid a white flash
// during startup; show it once the first screen has actually painted.
export function showWindow() {
  if (inShell) Neutralino.window.show();
}

// Keep the native titlebar in sync with where the person actually is, e.g.
// "ARKlight Installer — Data visualization", instead of a static title.
export function setWindowTitle(section?: string) {
  const title = section ? `ARKlight Installer — ${section}` : 'ARKlight Installer';
  if (inShell) Neutralino.window.setTitle(title).catch(() => {});
  else document.title = title;
}

export function openExternal(url: string) {
  if (inShell) Neutralino.os.open(url).catch(() => {});
  else window.open(url, '_blank', 'noopener');
}

export function closeApp() {
  if (inShell) quit();
}

