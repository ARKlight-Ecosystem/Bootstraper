import { useEffect, useState } from 'preact/hooks';
import { ExternalLink } from 'lucide-preact';
import { openExternal } from '../lib/shell';

// Opens the site inside the installer window itself.
export function WebPage({ title, url }: { title: string; url: string }) {
  const [loaded, setLoaded] = useState(false);
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setSlow(true), 9000);
    return () => clearTimeout(t);
  }, []);

  return (
    <div class="flex min-h-0 flex-1 flex-col">
      <div class="flex items-center justify-between gap-3 border-b border-steel-200 bg-steel-50 px-3 py-1.5">
        <span class="mono truncate text-steel-500">{url}</span>
        <span class="ml-auto hidden shrink-0 text-[12px] text-steel-500 min-[700px]:inline">Blank page? The site may not allow embedding.</span>
        <button class="btn !px-3 !py-1 text-[12px]" onClick={() => openExternal(url)}>
          <ExternalLink size={13} /> Open in browser
        </button>
      </div>
      <div class="relative min-h-0 flex-1 bg-white">
        {!loaded && (
          <div class="absolute inset-0 grid place-items-center text-center">
            <div>
              <div class="aero-progress busy mx-auto w-48"><i /></div>
              <p class="mt-3 text-steel-500">Loading {title}…</p>
              {slow && <p class="mt-1 text-[12px] text-steel-500">Taking a while. You may be offline, or the site is slow.</p>}
            </div>
          </div>
        )}
        <iframe
          src={url}
          title={title}
          class="h-full w-full border-0 bg-white"
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
          onLoad={() => setLoaded(true)}
        />
      </div>
    </div>
  );
}
