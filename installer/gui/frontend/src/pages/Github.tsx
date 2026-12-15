import { useEffect, useState } from 'preact/hooks';
import { ExternalLink, Star, GitFork } from 'lucide-preact';
import { GithubMark } from '../components/GithubMark';
import { Page } from '../components/Page';
import { OfflineState } from '../components/OfflineState';
import { openExternal } from '../lib/shell';
import type { Source } from '../lib/items';

/* eslint-disable @typescript-eslint/no-explicit-any */
type Gh = Extract<Source, { kind: 'github' }>;

// github.com refuses to be framed, so these pages are rendered natively from
// GitHub's public REST API instead. "Open on GitHub" is always available.
export function GithubPage({ title, src }: { title: string; src: Gh }) {
  const [data, setData] = useState<{ head: any; repos: any[] } | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let live = true;
    setData(null);
    setFailed(false);
    const api = 'https://api.github.com';
    const get = (p: string) => fetch(api + p, { headers: { Accept: 'application/vnd.github+json' } }).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); });
    const load = async () => {
      if (src.type === 'repo') return { head: await get(`/repos/${src.owner}/${src.repo}`), repos: [] };
      const base = src.type === 'org' ? 'orgs' : 'users';
      const [head, repos] = await Promise.all([get(`/${base}/${src.owner}`), get(`/${base}/${src.owner}/repos?sort=updated&per_page=8`)]);
      return { head, repos };
    };
    load().then((d) => live && setData(d), () => live && setFailed(true));
    return () => { live = false; };
  }, [src, attempt]);

  const open = (
    <button class="btn btn-primary" onClick={() => openExternal(src.url)}><GithubMark size={15} /> Open on GitHub <ExternalLink size={13} /></button>
  );

  if (failed) {
    return (
      <Page title={title}>
        <OfflineState title="Couldn't load this from GitHub" onRetry={() => setAttempt((n) => n + 1)} onOpenExternal={() => openExternal(src.url)}>
          You may be offline, or GitHub's API is rate-limiting this request.
        </OfflineState>
      </Page>
    );
  }
  if (!data) {
    return (
      <Page title={title}>
        <div class="aero-progress busy w-56"><i /></div>
        <p class="mt-3 text-steel-500">Contacting GitHub…</p>
      </Page>
    );
  }

  const h = data.head;
  const avatar = h.avatar_url ?? h.owner?.avatar_url;
  const blurb = h.description ?? h.bio ?? '';
  const stats: string[] = src.type === 'repo'
    ? [h.language, h.license?.spdx_id].filter(Boolean)
    : [`${h.public_repos} public repos`, h.followers != null ? `${h.followers} followers` : ''].filter(Boolean);

  return (
    <Page title={title}>
      <div class="flex items-start gap-4">
        {avatar && <img src={avatar} width={72} height={72} alt="" class="rounded-md border border-steel-300 shadow-sm" />}
        <div class="min-w-0">
          <p class="text-[17px] font-semibold text-steel-900">{h.name ?? h.login ?? h.full_name}</p>
          {blurb && <p class="mt-0.5 text-steel-700 select-text">{blurb}</p>}
          <p class="mt-1 text-[12px] text-steel-500">{stats.join('  •  ')}</p>
          {src.type === 'repo' && (
            <p class="mt-1 flex items-center gap-3 text-[12px] text-steel-500">
              <span class="inline-flex items-center gap-1"><Star size={13} /> {h.stargazers_count}</span>
              <span class="inline-flex items-center gap-1"><GitFork size={13} /> {h.forks_count}</span>
              <span>Updated {new Date(h.pushed_at).toLocaleDateString()}</span>
            </p>
          )}
        </div>
      </div>

      {src.type === 'repo' && h.topics?.length > 0 && (
        <div class="mt-3 flex flex-wrap gap-1.5">
          {h.topics.map((t: string) => <span key={t} class="rounded-full border border-steel-300 bg-steel-50 px-2.5 py-0.5 text-[11.5px] text-steel-700">{t}</span>)}
        </div>
      )}

      <div class="mt-5">{open}</div>

      {data.repos.length > 0 && (
        <div class="mt-6">
          <p class="mb-1 text-[13px] font-semibold text-steel-900">Recently updated</p>
          <div class="divide-y divide-steel-200 border-y border-steel-200">
            {data.repos.map((r) => (
              <button key={r.id} class="flex w-full items-start justify-between gap-4 px-1 py-2 text-left hover:bg-crimson-500/[0.06]" onClick={() => openExternal(r.html_url)}>
                <span class="min-w-0">
                  <b class="block truncate text-steel-900">{r.name}</b>
                  {r.description && <span class="block truncate text-[12px] text-steel-500">{r.description}</span>}
                </span>
                <span class="inline-flex shrink-0 items-center gap-1 text-[12px] text-steel-500"><Star size={12} /> {r.stargazers_count}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </Page>
  );
}
