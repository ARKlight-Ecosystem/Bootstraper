import type { ComponentType } from 'preact';
import { Download, Globe, ChartColumn, Boxes, Sparkles, UserRound } from 'lucide-preact';

export type Source =
  | { kind: 'install' }
  | { kind: 'web'; url: string }
  | { kind: 'github'; type: 'org' | 'user' | 'repo'; owner: string; repo?: string; url: string };

export interface Item {
  id: string; title: string; sub: string; icon: ComponentType<{ size?: number; strokeWidth?: number; class?: string }>; source: Source;
}

export const ITEMS: Item[] = [
  { id: 'install', title: 'ARKlight installation', sub: 'Install, update, repair, uninstall', icon: Download, source: { kind: 'install' } },
  { id: 'website', title: 'ARKlight dev website', sub: 'Docs and guides', icon: Globe, source: { kind: 'web', url: 'https://arklight.arklight-compiler.workers.dev/' } },
  { id: 'dataviz', title: 'Data visualization with ARKlight', sub: 'See what ARKlight can build', icon: ChartColumn, source: { kind: 'web', url: 'https://arklight.horizonarkstudio.workers.dev/' } },
  { id: 'ecosystem', title: 'ARKlight Ecosystem', sub: 'Projects on GitHub', icon: Boxes, source: { kind: 'github', type: 'org', owner: 'ARKlight-Ecosystem', url: 'https://github.com/ARKlight-Ecosystem' } },
  { id: 'skills', title: 'ARKlight Skills Collection', sub: 'Skills for ARKlight', icon: Sparkles, source: { kind: 'github', type: 'repo', owner: 'ARKlight-Ecosystem', repo: 'Skills', url: 'https://github.com/ARKlight-Ecosystem/Skills' } },
  { id: 'maintainer', title: 'About maintainer', sub: 'Rae-ARK on GitHub', icon: UserRound, source: { kind: 'github', type: 'user', owner: 'Rae-ARK', url: 'https://github.com/Rae-ARK' } },
];

export const itemUrl = (i: Item) => (i.source.kind === 'install' ? undefined : i.source.url);
