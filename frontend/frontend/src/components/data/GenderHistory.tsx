'use client';

import { useState } from 'react';
import { Download, LineChart as LineChartIcon, Table2 } from 'lucide-react';
import { FullscreenChart } from '@/components/data/FullscreenChart';
import { TrendLineChart } from '@/components/ui/charts/TrendLineChart';
import type { ChartRow, ChartSeries } from '@/components/ui/charts/chartTheme';
import { cn } from '@/lib/utils';

type Indicator = { key: string; label: string; unit: string; suffix: string; rows: ChartRow[] };

const fmt = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 1 });

export function GenderHistory({
  title,
  legend,
  series,
  indicators,
  file,
}: {
  title: string;
  legend: string;
  series: ChartSeries[];
  indicators: Indicator[];
  file: string;
}) {
  const [pick, setPick] = useState(0);
  const [view, setView] = useState<'chart' | 'table'>('chart');
  const ind = indicators[pick] ?? indicators[0];
  const shown = series.filter((s) => ind.rows.some((r) => r[s.key] != null));
  const cell = (v: string | number | null) =>
    typeof v === 'number' ? `${ind.suffix === ' pp' && v > 0 ? '+' : ''}${fmt.format(v)}${ind.suffix}` : '—';

  function download() {
    const head = ['Año', ...shown.map((s) => s.label)];
    const body = ind.rows.map((r) => [String(r.label), ...shown.map((s) => (typeof r[s.key] === 'number' ? fmt.format(r[s.key] as number) : ''))]);
    const csv = [head, ...body].map((row) => row.join(';')).join('\r\n');
    const url = URL.createObjectURL(new Blob([`﻿${csv}`], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = file;
    link.click();
    URL.revokeObjectURL(url);
  }

  const seg = (on: boolean) =>
    cn(
      'inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[12.5px] font-semibold transition-colors',
      on ? 'bg-canvas text-brand shadow-sm' : 'text-muted-text hover:text-heading',
    );

  return (
    <div className="border-t border-card-border bg-surface/60 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-[15px] font-semibold text-heading">{title}</h3>
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg bg-surface-2 p-0.5" role="group" aria-label="Vista de la evolución">
            <button type="button" aria-pressed={view === 'chart'} onClick={() => setView('chart')} className={seg(view === 'chart')}>
              <LineChartIcon className="size-4" aria-hidden /> Gráfico
            </button>
            <button type="button" aria-pressed={view === 'table'} onClick={() => setView('table')} className={seg(view === 'table')}>
              <Table2 className="size-4" aria-hidden /> Tabla
            </button>
          </div>
          <button
            type="button"
            onClick={download}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-card-border bg-canvas px-3 text-[12.5px] font-semibold text-body hover:bg-surface-alt focus-visible:outline-2 focus-visible:outline-focus"
          >
            <Download className="size-4 text-muted-text" aria-hidden /> Descargar CSV
          </button>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[10.5px] font-bold tracking-[0.08em] text-label uppercase">
          {legend}:
          {shown.map((s) => (
            <span key={s.key} className="flex items-center gap-1.5 tracking-normal text-heading normal-case">
              <span className="h-0.5 w-4 rounded" style={{ background: s.color }} aria-hidden />
              {s.label}
            </span>
          ))}
        </p>
        {indicators.length > 1 && (
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Indicador">
            <span className="text-[10.5px] font-bold tracking-[0.08em] text-label uppercase">Indicador</span>
            {indicators.map((i, n) => (
              <button
                key={i.key}
                type="button"
                aria-pressed={n === pick}
                onClick={() => setPick(n)}
                className={cn(
                  'rounded-md border px-2.5 py-1 text-[11.5px] font-medium',
                  n === pick ? 'border-brand bg-canvas text-brand' : 'border-transparent text-muted-text hover:text-heading',
                )}
              >
                {i.label}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="mt-3 rounded-lg bg-canvas p-3">
        {ind.rows.length === 0 ? (
          <p className="p-4 text-sm text-muted-text">No hay datos de este indicador.</p>
        ) : view === 'chart' ? (
          <FullscreenChart title={`${title} · ${ind.label}`} legend={shown}>
            <TrendLineChart data={ind.rows} series={shown} unit={ind.unit} />
          </FullscreenChart>
        ) : (
          <div className="max-h-[22rem] overflow-auto">
            <table className="w-full min-w-[28rem] text-left text-[12.5px]">
              <thead className="sticky top-0 bg-surface-2 text-[10.5px] tracking-wide text-muted-text uppercase">
                <tr>
                  <th scope="col" className="px-3 py-2">Año</th>
                  {shown.map((s) => (
                    <th key={s.key} scope="col" className="px-3 py-2 text-right">{s.label}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-card-border">
                {ind.rows.map((r) => (
                  <tr key={String(r.label)} className="hover:bg-surface">
                    <td className="px-3 py-2 font-medium text-heading">{r.label}</td>
                    {shown.map((s) => (
                      <td key={s.key} className="px-3 py-2 text-right text-body">{cell(r[s.key])}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
