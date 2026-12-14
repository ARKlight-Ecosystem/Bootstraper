import type { ComponentChildren } from 'preact';

export const Page = ({ title, children, sub }: { title: string; sub?: string; children: ComponentChildren }) => (
  <div class="view mx-auto flex min-h-full w-full max-w-[640px] flex-col px-8 py-7">
    <h1 class="text-[24px] font-light leading-tight tracking-tight text-steel-900">{title}</h1>
    {sub && <p class="mt-1 text-steel-500">{sub}</p>}
    <div class="mt-4 border-t border-steel-200 pt-5">{children}</div>
  </div>
);

export const Note = ({ title, children, tone = 'info' }: { title?: string; children: ComponentChildren; tone?: 'info' | 'bad' }) => (
  <div class={`mt-4 rounded-[3px] border px-3.5 py-2.5 text-[12.5px] leading-relaxed ${tone === 'bad' ? 'border-crimson-300 bg-crimson-500/[0.07]' : 'border-steel-300 bg-steel-50'} text-steel-700`}>
    {title && <b class="block text-steel-900">{title}</b>}
    {children}
  </div>
);
