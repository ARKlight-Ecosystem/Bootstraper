import { useEffect, useRef, useState } from 'preact/hooks';
import { ArrowRight, CircleCheck, TriangleAlert, RefreshCw, Wrench, Trash2 } from 'lucide-preact';
import { Page, Note } from '../components/Page';
import { runBackend, type Result } from '../lib/backend';
import { closeApp } from '../lib/shell';

/* eslint-disable @typescript-eslint/no-explicit-any */
type Py = { path: string; version: string };
type V =
  | { t: 'busy'; title: string; note: string; lines: string[] }
  | { t: 'noconn'; retry: () => void }
  | { t: 'runtime'; cands: Py[] }
  | { t: 'done'; title: string; lines: string[]; mode: string; line: string; where: string; pathNeeds?: boolean }
  | { t: 'manage'; mode: string; entry: string }
  | { t: 'pivot'; interpreter?: string }
  | { t: 'confirm' }
  | { t: 'removed'; lines: string[] }
  | { t: 'error'; title: string; message: string; back: () => void; label: string };

const modeName = (m: string) => (m === 'private' ? 'Private runtime' : 'System Python');

const Tasks = ({ lines, live }: { lines: string[]; live?: boolean }) => (
  <ul class="mt-4 grid gap-2">
    {lines.map((l, i) => (
      <li key={i} class="view flex items-start gap-2 text-steel-900"><CircleCheck size={16} class="mt-px shrink-0 text-crimson-600" />{l}</li>
    ))}
    {live && <li class="flex items-center gap-2 text-steel-500"><span class="h-4 w-4 animate-[spin_.9s_linear_infinite] rounded-full border-2 border-steel-300 border-t-crimson-500" />Working…</li>}
  </ul>
);

const Cmd = ({ title, sub, onClick, danger }: { title: string; sub: string; onClick: () => void; danger?: boolean }) => (
  <button class="cmdlink" onClick={onClick}>
    <span class="arrow mt-0.5"><ArrowRight size={14} /></span>
    <span><b class={`block text-[14px] ${danger ? 'text-crimson-600' : 'text-steel-900'}`}>{title}</b><span class="text-[12.5px] text-steel-500">{sub}</span></span>
  </button>
);

export function InstallPage() {
  const [v, setV] = useState<V>({ t: 'busy', title: 'Checking your system', note: 'Looking for an existing ARKlight install…', lines: [] });
  const mode = useRef<string>('');
  const alive = useRef(true);
  useEffect(() => { alive.current = true; boot(); return () => { alive.current = false; }; }, []);

  const set = (n: V) => alive.current && setV(n);
  const busy = (title: string, note: string) => set({ t: 'busy', title, note, lines: [] });
  const push = (l: string) => alive.current && setV((p) => (p.t === 'busy' ? { ...p, lines: [...p.lines, l] } : p));
  const fail = (title: string, message: string, back: () => void, label = 'Back') => set({ t: 'error', title, message, back, label });
  const msg = (e: any) => (e && e.message) || String(e);

  async function boot() {
    busy('Checking your system', 'Looking for an existing ARKlight install…');
    try {
      const { result } = await runBackend(['state']);
      if (result.installed) { mode.current = result.mode; set({ t: 'manage', mode: result.mode, entry: result.entry }); }
      else await connect(startRuntime);
    } catch (e) { fail("Couldn't check install state", `${msg(e)}\nNothing on your system has been touched.`, boot, 'Try again'); }
  }

  // Connectivity pre-flight (Architecture.md §4): must pass before anything
  // below touches the filesystem. On failure we stop, leaving nothing behind.
  async function connect(next: () => void, back: () => void = boot) {
    busy('Checking your connection', 'Reaching out to PyPI…');
    let r: Result;
    try { ({ result: r } = await runBackend(['connectivity'])); }
    catch (e) { return fail("The connection check didn't run", msg(e), () => connect(next, back), 'Retry'); }
    if (!r.reachable) return set({ t: 'noconn', retry: () => connect(next, back) });
    next();
  }

  async function startRuntime() {
    busy('Looking for Python', 'Checking this computer for a compatible Python…');
    try { const { result } = await runBackend(['list-pythons']); set({ t: 'runtime', cands: result.candidates }); }
    catch (e) { fail('Python detection failed', msg(e), startRuntime, 'Try again'); }
  }

  async function install(cmd: string, python?: string) {
    busy('Installing ARKlight', 'This takes a moment. You can leave this window open.');
    try {
      const { result, progress } = await runBackend(python ? [cmd, python] : [cmd], push);
      mode.current = result.mode;
      set({ t: 'done', title: 'ARKlight is installed', lines: progress, mode: result.mode, line: 'Run arklight from', where: result.wrapper, pathNeeds: result.path_needs_update });
    } catch (e) { fail('Install failed', msg(e), startRuntime, 'Back to runtime choice'); }
  }

  async function run(title: string, note: string, cmd: string, doneTitle: string) {
    busy(title, note);
    try {
      const { result, progress } = await runBackend([cmd], push);
      mode.current = result.mode;
      set({ t: 'done', title: doneTitle, lines: progress, mode: result.mode, line: 'Entry point', where: result.entry });
    } catch (e) { fail(`${title.split(' ')[0]} failed`, msg(e), boot); }
  }

  const update = () => connect(() => run('Updating ARKlight', 'Fetching the current release…', `update-${mode.current}`, 'ARKlight is up to date'), boot);

  const repair = () => connect(async () => {
    busy('Checking your install', 'Validating the Python this install depends on…');
    try {
      const { result: c } = await runBackend(['check-repair']);
      if (c.mode === 'private') return run('Repairing ARKlight', 'This takes a moment.', 'repair-private', 'Repaired');
      if (c.interpreter_valid) return run('Repairing ARKlight', 'This takes a moment.', 'repair-system', 'Repaired');
      set({ t: 'pivot', interpreter: c.interpreter });
    } catch (e) { fail('Repair check failed', msg(e), boot); }
  }, boot);

  async function uninstall() {
    busy('Uninstalling ARKlight', 'This takes a moment.');
    try { const { progress } = await runBackend(['uninstall'], push); set({ t: 'removed', lines: progress }); }
    catch (e) { fail('Uninstall failed', msg(e), boot); }
  }

  switch (v.t) {
    case 'busy':
      return (
        <Page title={v.title}>
          <div class="aero-progress busy"><i /></div>
          <p class="mt-2 text-steel-500">{v.note}</p>
          <Tasks lines={v.lines} live />
        </Page>
      );

    case 'noconn':
      return (
        <Page title="No internet connection">
          <div class="aero-progress error"><i /></div>
          <Note tone="bad" title="ARKlight can't be installed offline">
            The Python runtime and the ARKlight package are downloaded during install, not bundled. That keeps this installer small. Reconnect, then try again.
          </Note>
          <div class="mt-5"><button class="btn btn-primary" onClick={v.retry}><RefreshCw size={14} /> Retry</button></div>
        </Page>
      );

    case 'runtime':
      return (
        <Page title="Choose a Python runtime" sub={v.cands.length ? 'Use a Python already on this computer, or give ARKlight its own.' : 'No system Python was found. A private runtime is the way to go.'}>
          <div class="grid gap-1">
            {v.cands.map((c) => <Cmd key={c.path} title={`Use System Python ${c.version}`} sub={c.path} onClick={() => install('install-system', c.path)} />)}
            <Cmd title="Install a private runtime" sub="Downloads its own self-contained Python, used only by ARKlight" onClick={() => install('install-private')} />
          </div>
        </Page>
      );

    case 'done':
      return (
        <Page title={v.title}>
          <div class="aero-progress"><i /></div>
          <Tasks lines={v.lines} />
          <div class="mt-5 rounded-[3px] border border-steel-300 bg-steel-50 px-3.5 py-2.5">
            <p class="text-[12px] text-steel-500">{modeName(v.mode)} · {v.line}</p>
            <p class="mono mt-0.5 break-all">{v.where}</p>
          </div>
          {v.pathNeeds && (
            <Note title="One more step">That folder isn't on your PATH yet. Add it to your shell's PATH to run <code>arklight</code> directly.</Note>
          )}
          <div class="mt-5 flex gap-2.5">
            <button class="btn btn-primary" onClick={boot}>Continue</button>
            <button class="btn" onClick={closeApp}>Close</button>
          </div>
        </Page>
      );

    case 'manage':
      return (
        <Page title="ARKlight is installed">
          <div class="rounded-[3px] border border-steel-300 bg-steel-50 px-3.5 py-2.5">
            <p class="text-[12px] text-steel-500">{modeName(v.mode)} · Entry point</p>
            <p class="mono mt-0.5 break-all">{v.entry}</p>
          </div>
          <div class="mt-4 grid gap-1">
            <Cmd title="Update" sub="Fetch and install the current stable release" onClick={update} />
            <Cmd title="Repair" sub="Fix a broken install" onClick={repair} />
            <Cmd danger title="Uninstall" sub="Remove ARKlight and its .ark file association" onClick={() => set({ t: 'confirm' })} />
          </div>
        </Page>
      );

    case 'pivot':
      return (
        <Page title="The original Python is gone">
          <Note title="Switch to a private runtime?">
            This install depends on <code>{v.interpreter || 'an interpreter that'}</code> still existing at its original path, and it no longer does. It was likely removed or upgraded outside ARKlight. Repair can move this install onto a private Python that only ARKlight uses, so this can't happen again.
          </Note>
          <div class="mt-5 flex gap-2.5">
            <button class="btn btn-primary" onClick={() => run('Repairing ARKlight', 'Moving to a private runtime…', 'repair-pivot', 'Repaired')}><Wrench size={14} /> Switch to a private runtime</button>
            <button class="btn" onClick={boot}>Cancel</button>
          </div>
        </Page>
      );

    case 'confirm':
      return (
        <Page title="Remove ARKlight?">
          <Note tone="bad" title="This can't be undone from here">It removes the ARKlight install and its <code>.ark</code> bundle file association.</Note>
          <div class="mt-5 flex gap-2.5">
            <button class="btn btn-primary" onClick={uninstall}><Trash2 size={14} /> Yes, uninstall</button>
            <button class="btn" onClick={boot}>Cancel</button>
          </div>
        </Page>
      );

    case 'removed':
      return (
        <Page title="ARKlight has been removed">
          <Tasks lines={v.lines} />
          <p class="mt-4 text-steel-700">You can close this window. Run the installer again any time to reinstall.</p>
          <div class="mt-5"><button class="btn" onClick={closeApp}>Close</button></div>
        </Page>
      );

    case 'error':
      return (
        <Page title={v.title}>
          <div class="aero-progress error"><i /></div>
          <Note tone="bad"><span class="mono block whitespace-pre-wrap">{v.message}</span></Note>
          <div class="mt-5"><button class="btn btn-primary" onClick={v.back}><TriangleAlert size={14} /> {v.label}</button></div>
        </Page>
      );
  }

}
