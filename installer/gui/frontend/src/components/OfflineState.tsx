import { WifiOff, RotateCw, ExternalLink } from 'lucide-preact';
import type { ComponentChildren } from 'preact';

// Shown wherever a page couldn't be reached (no internet, site down, or
// blocked from embedding) so people aren't left staring at a dead spinner.
export const OfflineState = ({
  title = "Can't reach this page",
  children,
  onRetry,
  onOpenExternal,
}: {
  title?: string;
  children?: ComponentChildren;
  onRetry?: () => void;
  onOpenExternal?: () => void;
}) => (
  <div class="grid flex-1 place-items-center p-6 text-center">
    <div class="max-w-[320px]">
      <div class="mx-auto grid h-14 w-14 place-items-center rounded-full border border-steel-300 bg-steel-50 text-crimson-500 shadow-sm">
        <WifiOff size={26} strokeWidth={1.75} />
      </div>
      <p class="mt-3 text-[15px] font-medium text-steel-900">{title}</p>
      <p class="mt-1 text-steel-500">
        {children ?? 'Check your internet connection, or the site may be temporarily down.'}
      </p>
      {(onRetry || onOpenExternal) && (
        <div class="mt-4 flex justify-center gap-2">
          {onRetry && (
            <button class="btn !px-3 !py-1.5 text-[12.5px]" onClick={onRetry}>
              <RotateCw size={13} /> Try again
            </button>
          )}
          {onOpenExternal && (
            <button class="btn !px-3 !py-1.5 text-[12.5px]" onClick={onOpenExternal}>
              <ExternalLink size={13} /> Open in browser
            </button>
          )}
        </div>
      )}
    </div>
  </div>
);
