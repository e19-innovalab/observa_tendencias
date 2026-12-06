'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Maximize2, X } from 'lucide-react';
import { buttonCls } from '@/components/data/ui';

type LegendItem = { label: string; color: string };

export function FullscreenChart({
  title,
  legend = [],
  children,
}: {
  title: string;
  legend?: LegendItem[];
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);
  const closer = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const overflow = document.body.style.overflow;
    const button = opener.current;
    document.body.style.overflow = 'hidden';
    closer.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener('keydown', onKey);
      button?.focus();
    };
  }, [open]);

  return (
    <div className="min-w-0">
      <div className="mb-2 flex justify-end">
        <button
          ref={opener}
          type="button"
          onClick={() => setOpen(true)}
          aria-label={`Ver en pantalla completa: ${title}`}
          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-card-border bg-canvas px-2.5 text-[12px] font-semibold text-body hover:bg-surface-alt focus-visible:outline-2 focus-visible:outline-focus"
        >
          <Maximize2 className="size-3.5 text-muted-text" aria-hidden /> Pantalla completa
        </button>
      </div>
      {children}
      {open &&
        createPortal(
          <div role="dialog" aria-modal="true" aria-label={title} className="fixed inset-0 z-[100] flex flex-col bg-canvas">
            <div className="flex items-center justify-between gap-3 border-b border-card-border px-4 py-3 sm:px-6">
              <h2 className="min-w-0 text-[15px] leading-tight font-semibold text-heading sm:text-[18px]">{title}</h2>
              <button ref={closer} type="button" onClick={() => setOpen(false)} className={`${buttonCls} h-10 shrink-0 px-4`}>
                <X className="size-4" aria-hidden /> Cerrar
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-auto px-3 py-4 sm:px-6 [&_.h-80]:h-[max(14rem,calc(100dvh-11rem))]">
              <p className="mb-3 hidden text-[12.5px] text-muted-text portrait:max-sm:block">
                Girá el celu para ver el gráfico más ancho.
              </p>
              {legend.length > 0 && (
                <p className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12.5px] text-heading">
                  {legend.map((item) => (
                    <span key={item.label} className="flex items-center gap-1.5">
                      <span className="h-0.5 w-4 rounded" style={{ background: item.color }} aria-hidden />
                      {item.label}
                    </span>
                  ))}
                </p>
              )}
              {children}
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
