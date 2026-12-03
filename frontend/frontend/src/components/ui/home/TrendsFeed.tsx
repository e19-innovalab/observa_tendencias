import Link from 'next/link';
import { cn } from '@/lib/utils';
import type { TrendFeedItem } from '@/lib/ui-types';

const LOOK: Record<string, { dot: string; badge: string }> = {
  high: {
    dot: 'bg-alert-critical-icon',
    badge: 'border-alert-critical-border bg-alert-critical-bg text-alert-critical-text',
  },
  medium: {
    dot: 'bg-alert-warning-icon',
    badge: 'border-alert-warning-border bg-alert-warning-bg text-alert-warning-text',
  },
  low: { dot: 'bg-alert-positive-icon', badge: 'border-card-border bg-surface text-body' },
};

export function TrendsFeed({ items }: { items: TrendFeedItem[] }) {
  return (
    <ul className="divide-y divide-card-border rounded-xl border border-card-border bg-canvas px-6">
      {items.map((item, index) => {
        const look = LOOK[item.severity ?? ''] ?? LOOK.low;
        return (
          <li key={item.id ?? `${item.title}-${index}`} className="py-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className={cn('size-2 rounded-full', look.dot)} aria-hidden />
              {item.severityLabel && (
                <span className={cn('rounded border px-1.5 text-[11px] font-medium', look.badge)}>
                  {item.severityLabel}
                </span>
              )}
              {item.type && (
                <span className="text-[10.5px] font-semibold tracking-[0.06em] text-body uppercase">
                  {item.type}
                </span>
              )}
              {item.isNew && (
                <span className="rounded bg-heading px-1.5 text-[10px] font-semibold text-white">
                  Nueva
                </span>
              )}
            </div>
            <p className="mt-2 text-sm font-semibold text-heading">
              {item.title} · {item.country}
            </p>
            <p className="mt-1 text-[13px] leading-relaxed text-body">{item.detail}</p>
            <div className="mt-4 flex items-center justify-between gap-3 border-t border-card-border pt-3 text-[12.5px]">
              <span className="text-muted-text">Detectada el {item.date}</span>
              {item.href && (
                <Link href={item.href} className="text-body hover:text-link hover:underline">
                  {item.linkLabel} →
                </Link>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
