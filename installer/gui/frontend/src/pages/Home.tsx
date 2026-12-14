import { useState } from 'preact/hooks';
import { Search } from 'lucide-preact';
import { ITEMS } from '../lib/items';

export function Home({ open }: { open: (id: string) => void }) {
  const [q, setQ] = useState('');
  const needle = q.trim().toLowerCase();
  const shown = ITEMS.filter((i) => !needle || `${i.title} ${i.sub}`.toLowerCase().includes(needle));

  return (
    <div class="view mx-auto flex min-h-full max-w-[780px] flex-col px-8 pb-6 pt-7">
      <h1 class="text-center text-[28px] font-light tracking-tight text-steel-900">ARKlight Setup</h1>
      <label class="relative mx-auto mt-4 block w-full max-w-[360px]">
        <span class="sr-only">Find an item</span>
        <input
          value={q}
          onInput={(e) => setQ((e.target as HTMLInputElement).value)}
          placeholder="Find an item"
          class="h-8 w-full select-text rounded-[3px] border border-steel-400 bg-white pl-3 pr-8 text-[13px] outline-none placeholder:text-steel-400 focus:border-crimson-500 focus:shadow-[0_0_0_2px_rgba(212,32,44,0.25)]"
        />
        <Search size={15} class="pointer-events-none absolute right-2.5 top-2 text-steel-500" />
      </label>

      <div class="mt-6 grid grid-cols-2 gap-1 min-[700px]:grid-cols-3">
        {shown.map((i) => (
          <button key={i.id} class="tile" onClick={() => open(i.id)}>
            <i.icon size={54} strokeWidth={1.1} class="text-crimson-600" />
            <span class="mt-2 text-[14px] font-semibold leading-snug text-steel-900">{i.title}</span>
            <span class="text-[12px] leading-snug text-steel-500">{i.sub}</span>
          </button>
        ))}
      </div>
      {!shown.length && <p class="mt-10 text-center text-steel-500">Nothing matches “{q}”.</p>}
    </div>
  );
}
