// Bridge to backend/main.py. Contract (unchanged): each command prints
// {"progress": "..."} lines, then one JSON result line as its last stdout
// line; failures go to stderr with a non-zero exit code.
import { inShell } from './shell';

/* eslint-disable @typescript-eslint/no-explicit-any */
declare const Neutralino: any;
declare const NL_PATH: string;
export type Result = Record<string, any>;
export interface Run { result: Result; progress: string[] }

const q = (a: string) => `"${a.replace(/"/g, '\\"')}"`;

export async function runBackend(args: string[], onProgress?: (line: string) => void): Promise<Run> {
  if (!inShell) return mockBackend(args, onProgress);
  const cmd = `python3 ${q(`${NL_PATH}/backend/main.py`)} ${args.map(q).join(' ')}`;
  try {
    return await streamed(cmd, onProgress);
  } catch (e: any) {
    if (e && e.__spawnUnavailable) return buffered(cmd, onProgress);
    throw e;
  }
}

// Live streaming via spawnProcess: progress shows up as it happens.
function streamed(cmd: string, onProgress?: (l: string) => void): Promise<Run> {
  return new Promise((resolve, reject) => {
    if (!Neutralino.os.spawnProcess) return reject({ __spawnUnavailable: true });
    const progress: string[] = [];
    let result: Result | undefined, buf = '', err = '', id: number | undefined;
    const pending: any[] = [];

    const take = (line: string) => {
      line = line.trim();
      if (!line) return;
      try {
        const o = JSON.parse(line);
        if ('progress' in o) { progress.push(o.progress); onProgress?.(o.progress); }
        else result = o;
      } catch { /* stray non-JSON output is ignored */ }
    };
    const handle = (d: any) => {
      if (d.action === 'stdOut') {
        buf += d.data;
        let i: number;
        while ((i = buf.indexOf('\n')) >= 0) { take(buf.slice(0, i)); buf = buf.slice(i + 1); }
      } else if (d.action === 'stdErr') err += d.data;
      else if (d.action === 'exit') {
        Neutralino.events.off('spawnedProcess', listener);
        take(buf);
        if (d.data !== 0 || !result) reject(new Error(err.trim() || `backend exited ${d.data}`));
        else resolve({ result, progress });
      }
    };
    const listener = (e: any) => (id === undefined ? pending.push(e.detail) : e.detail.id === id && handle(e.detail));

    Neutralino.events.on('spawnedProcess', listener);
    Neutralino.os.spawnProcess(cmd, { cwd: NL_PATH }).then((p: any) => {
      id = p.id;
      pending.filter((d) => d.id === id).forEach(handle);
    }, (e: any) => { Neutralino.events.off('spawnedProcess', listener); reject({ __spawnUnavailable: true, e }); });
  });
}

// Fallback: run to completion, then replay progress lines.
async function buffered(cmd: string, onProgress?: (l: string) => void): Promise<Run> {
  const p = await Neutralino.os.execCommand(cmd, { cwd: NL_PATH });
  if (p.exitCode !== 0) throw new Error(p.stdErr || `backend exited ${p.exitCode}`);
  const lines = p.stdOut.trim().split('\n').filter(Boolean).map((l: string) => JSON.parse(l));
  const progress = lines.filter((l: Result) => 'progress' in l).map((l: Result) => l.progress as string);
  progress.forEach((l: string) => onProgress?.(l));
  return { result: lines[lines.length - 1], progress };
}

// ---- dev-only mock (browser, no Neutralino) --------------------------------
let mockInstalled: Result | null = null;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function mockBackend(args: string[], onProgress?: (l: string) => void): Promise<Run> {
  const [cmd] = args;
  const progress: string[] = [];
  const say = async (m: string) => { await wait(650); progress.push(m); onProgress?.(m); };
  await wait(350);
  switch (cmd) {
    case 'state': return { progress, result: mockInstalled ? { installed: true, ...mockInstalled } : { installed: false } };
    case 'connectivity': return { progress, result: { reachable: true } };
    case 'list-pythons': return { progress, result: { candidates: [{ path: '/usr/bin/python3', version: '3.12.3' }] } };
    case 'check-repair': return { progress, result: { mode: 'system', interpreter_valid: true } };
    case 'uninstall':
      await say('Removed the ARKlight environment'); await say('Removed the .ark file association');
      mockInstalled = null; return { progress, result: {} };
    default: {
      const mode = cmd.includes('private') || cmd === 'repair-pivot' ? 'private' : 'system';
      for (const m of ['Created an isolated environment', 'Fetched the current ARKlight release', 'Installed ARKlight', 'Created the launcher']) await say(m);
      mockInstalled = { mode, entry: '~/.arklight/venv/bin/arklight' };
      return { progress, result: { mode, entry: mockInstalled.entry, wrapper: '~/.local/bin/arklight', path_needs_update: true } };
    }
  }
}
