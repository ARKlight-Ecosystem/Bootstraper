import { useEffect, useState } from 'preact/hooks';
import { ArrowLeft, ArrowRight, ChevronRight } from 'lucide-preact';
import logo from './assets/logo-96.png';
import { ITEMS } from './lib/items';
import { showWindow, setWindowTitle } from './lib/shell';
import { Home } from './pages/Home';
import { InstallPage } from './pages/Install';
import { WebPage } from './pages/Web';
import { GithubPage } from './pages/Github';

export function App() {
  // Explorer-style history so Back/Forward behave the way people expect.
  const [nav, setNav] = useState({ stack: ['home'], i: 0 });
  const id = nav.stack[nav.i];
  const item = ITEMS.find((x) => x.id === id);

  const go = (to: string) =>
    setNav((n) => (n.stack[n.i] === to ? n : { stack: [...n.stack.slice(0, n.i + 1), to], i: n.i + 1 }));
  const step = (d: number) => setNav((n) => ({ ...n, i: n.i + d }));

  // Window starts hidden (neutralino.config.json "hidden": true) to avoid a
  // white flash during Neutralino's startup; show it now that the first
  // screen has been committed. Don't gate this on requestAnimationFrame: a
  // hidden/unmapped WebKitGTK window never gets driven by the compositor, so
  // rAF callbacks never fire there and show() would deadlock waiting on a
  // paint that can't happen until the window is already visible. The
  // pre-rewrite vanilla-JS version called Neutralino.window.show()
  // synchronously right after the first render for the same reason.
  useEffect(() => { showWindow(); }, []);
  useEffect(() => { setWindowTitle(item?.title); }, [item]);

  return (
    <div class="aero-desk relative flex h-full flex-col gap-2.5 overflow-hidden p-3 pt-2.5">
      <header class="glass relative z-10 flex items-center gap-2.5 rounded-md px-3 py-2.5">
        <button class="nav-orb" disabled={nav.i === 0} onClick={() => step(-1)} aria-label="Back"><ArrowLeft size={16} /></button>
        <button class="nav-orb" disabled={nav.i >= nav.stack.length - 1} onClick={() => step(1)} aria-label="Forward"><ArrowRight size={16} /></button>
        <nav class="address text-[13px]" aria-label="Location">
          <img src={logo} width={18} height={18} alt="" class="mx-0.5 rounded-full" />
          <button class="crumb" onClick={() => go('home')}>ARKlight</button>
          {item && (<><ChevronRight size={13} class="text-steel-400" /><span class="truncate px-1.5">{item.title}</span></>)}
        </nav>
      </header>

      <main class="pane relative z-10 flex min-h-0 flex-1 flex-col overflow-y-auto rounded-[3px]">
        {!item && <Home open={go} />}
        {item?.source.kind === 'install' && <InstallPage />}
        {item?.source.kind === 'web' && <WebPage key={item.id} title={item.title} url={item.source.url} />}
        {item?.source.kind === 'github' && <GithubPage key={item.id} title={item.title} src={item.source} />}
      </main>
    </div>
  );
}
