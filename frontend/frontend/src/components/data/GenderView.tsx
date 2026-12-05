import Link from 'next/link';
import { ChevronDown, ChevronRight, Info, RefreshCw } from 'lucide-react';
import { CountryFilter } from '@/components/data/CountryFilter';
import { GenderHistory } from '@/components/data/GenderHistory';
import { SectorChips, sectorLook } from '@/components/data/SectorKpisView';
import { UrlSelect } from '@/components/data/UrlSelect';
import { ErrorNote } from '@/components/data/ui';
import { ChartCard } from '@/components/ui/charts/ChartCard';
import { COUNTRY_COLORS, FALLBACK_COLOR, type ChartRow, type ChartSeries } from '@/components/ui/charts/chartTheme';
import { FilterLabel, FilterPanel } from '@/components/ui/filters/FilterPanel';
import { getCountries } from '@/lib/api/panorama';
import { getSectorKpis } from '@/lib/api/graduatesExtended';
import { cn } from '@/lib/utils';

type SearchParams = { country?: string; anio?: string; sector_kpi?: string };
type Kpis = Awaited<ReturnType<typeof getSectorKpis>>;
type Item = Kpis['items'][number];
type Field = 'pct_mujeres_graduadas' | 'pct_mujeres_ocupadas' | 'brecha_graduados_pct' | 'brecha_empleo_pct' | 'brecha_salarial_pct';

/** Pestañas internas de la pantalla: cada una muestra su tabla y su gráfico de líneas. */
export type GenderTab = 'titulados' | 'ocupados';

const one = new Intl.NumberFormat('es-AR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const whole = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 0 });
const TOTAL = 'Total';
const percent = (v: number | null | undefined) => (v == null ? '—' : `${one.format(v)}%`);
const points = (v: number | null | undefined) => (v == null ? '—' : `${v > 0 ? '+' : ''}${one.format(v)} pp`);
const count = (v: number | null | undefined) => (v == null ? '—' : whole.format(v));
const avg = (vs: (number | null | undefined)[]) => {
  const ok = vs.filter((v): v is number => v != null);
  return ok.length ? ok.reduce((a, b) => a + b, 0) / ok.length : null;
};
const parity = (v: number | null) =>
  v == null ? null : v < 40 ? 'Subrepresentación femenina' : v > 60 ? 'Concentración femenina' : 'Zona de paridad';

const SECTOR_COLORS: Record<string, string> = {
  'economía del conocimiento': '#8b5cf6',
  energía: '#eab308',
  salud: '#10b981',
  tecnología: '#2563eb',
  turismo: '#06b6d4',
};
const RANK = ['bg-heading', 'bg-brand-deep', 'bg-brand', 'bg-brand/75', 'bg-brand/45'];
const TICKS = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100];

const COPY = {
  titulados: {
    title: 'Titulados por sexo',
    text: 'Cuántas personas se titulan y cómo se reparten. La brecha es el % de mujeres menos el % de varones: positiva significa más mujeres. Argentina publica el sexo solo para el total del país; la categoría no binaria solo aparece en Chile.',
    source: 'Mi Futuro (SIES Chile), Anuarios DIU y MEC',
    pct: 'pct_mujeres_graduadas',
    gap: 'brecha_graduados_pct',
    axis: 'Distribución de graduación (% mujeres)',
    gapHead: 'Brecha titulación',
    lastHead: 'Diagnóstico',
    word: 'titulados',
    total: 'Total mujeres tituladas',
    gapName: 'Brecha de titulación',
  },
  ocupados: {
    title: 'Personas ocupadas y salarios',
    text: 'Participación de las mujeres en el empleo del sector (OIT). La brecha de empleo es el % de mujeres menos el % de varones. La brecha salarial es cuánto menos ganan las mujeres que los varones, sin ajustar por ocupación ni horas; negativa significa que ganan más.',
    source: 'OIT (ILOSTAT)',
    pct: 'pct_mujeres_ocupadas',
    gap: 'brecha_empleo_pct',
    axis: 'Distribución de ocupación (% mujeres)',
    gapHead: 'Brecha empleo',
    lastHead: 'Brecha salarial',
    word: 'ocupados',
    total: 'Total mujeres ocupadas',
    gapName: 'Brecha de empleo',
  },
} as const;

const DIAG: Record<string, string> = {
  'Concentración femenina': 'border-sector-knowledge/40 bg-sector-knowledge-soft text-sector-knowledge',
  'Zona de paridad': 'border-brand/30 bg-info-soft text-brand',
  'Subrepresentación femenina': 'border-alert-warning-border bg-alert-warning-bg text-alert-warning-text',
};

function Pill({ className, children }: { className: string; children: React.ReactNode }) {
  return (
    <span className={cn('inline-flex h-7 min-w-24 items-center justify-center rounded-full px-3 text-[12px] font-semibold whitespace-nowrap', className)}>
      {children}
    </span>
  );
}

function GapPill({ v }: { v: number | null | undefined }) {
  return (
    <Pill className={v == null ? 'bg-surface-2 text-muted-text' : v > 0 ? 'bg-alert-positive-bg text-alert-positive-text' : 'bg-info-soft text-brand'}>
      {points(v)}
    </Pill>
  );
}

function DiagPill({ text }: { text: string | null | undefined }) {
  if (!text) return <Pill className="bg-surface-2 text-muted-text">—</Pill>;
  return (
    <Pill className={cn('border', DIAG[text] ?? 'border-card-border bg-surface-2 text-muted-text')}>
      {text.replace('Subrepresentación femenina', 'Subrepresentación fem.')}
    </Pill>
  );
}

type Row = { key: string; label: React.ReactNode; pct: number; gap: number | null | undefined; last: React.ReactNode };

function Bars({ rows, head, axis, gapHead, lastHead, ranked }: { rows: Row[]; head: string; axis: string; gapHead: string; lastHead: string; ranked: boolean }) {
  const grid = 'grid gap-x-4 sm:grid-cols-[11rem_minmax(0,1fr)_7rem_10.5rem] sm:items-center';
  const zone = <span className="absolute inset-y-0 left-[40%] w-[20%] bg-brand/6" aria-hidden />;
  return (
    <div className="mt-4">
      <div className={cn(grid, 'text-[10.5px] font-bold tracking-[0.08em] text-label uppercase')}>
        <span className="hidden sm:block">{head}</span>
        <span className="relative block sm:pb-6">
          {axis}
          <span className="absolute bottom-0 left-[40%] hidden w-[20%] rounded-t sm:block bg-brand/10 py-1 text-center text-[9.5px] tracking-normal text-brand-deep normal-case">
            Zona de paridad (40%-60%)
          </span>
        </span>
        <span className="hidden text-center sm:block">{gapHead}</span>
        <span className="hidden text-center sm:block">{lastHead}</span>
      </div>
      {rows.map((r, i) => (
        <div key={r.key} className={cn(grid, 'border-t border-card-border py-2 sm:border-0 sm:py-0')}>
          <div className="min-w-0 py-1 sm:py-2">{r.label}</div>
          <div className="relative flex h-10 items-center">
            {zone}
            <div
              className={cn('relative flex h-6 min-w-14 items-center justify-end rounded-md px-2 text-[11.5px] font-bold text-white', ranked ? RANK[Math.min(i, RANK.length - 1)] : 'bg-brand')}
              style={{ width: `${Math.min(r.pct, 100)}%` }}
            >
              {percent(r.pct)}
            </div>
          </div>
          <div className="flex flex-wrap gap-2 py-1 sm:contents">
            <div className="sm:flex sm:justify-center">
              <GapPill v={r.gap} />
            </div>
            <div className="sm:flex sm:justify-center">{r.last}</div>
          </div>
        </div>
      ))}
      <div className={cn(grid, 'hidden sm:grid')}>
        <span />
        <div>
          <div className="relative h-5 border-t border-card-border text-[10.5px] text-muted-text">
            {TICKS.map((t) => (
              <span key={t} className="absolute top-1 -translate-x-1/2" style={{ left: `${t}%` }}>
                {t}%
              </span>
            ))}
          </div>
          <p className="mt-1 text-center text-[10.5px] font-bold tracking-[0.08em] text-brand-deep uppercase">% Mujeres</p>
        </div>
      </div>
    </div>
  );
}

function Summary({ kind, pct, gap, extra }: { kind: string; pct: number | null; gap: number | null; extra: React.ReactNode }) {
  return (
    <p className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-2xl bg-info-soft/60 px-4 py-1.5 sm:rounded-full text-[12px] font-semibold text-brand-deep">
      Promedio {kind}: <span className="text-brand">{percent(pct)} Mujeres</span>
      <span className="text-placeholder" aria-hidden>·</span>
      {extra ?? <>Brecha: {points(gap)}</>}
    </p>
  );
}

function History({ span, open, children }: { span: string; open: boolean; children: React.ReactNode }) {
  return (
    <details open={open} className="group mt-5 overflow-hidden rounded-xl border border-card-border">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-3.5 text-[14px] text-heading hover:bg-surface [&::-webkit-details-marker]:hidden">
        <span className="flex items-center gap-2">
          <ChevronDown className="size-4 -rotate-90 transition-transform group-open:rotate-0" aria-hidden />
          Ver evolución histórica ({span})
        </span>
        <span className="flex items-center gap-1 text-[12.5px] text-body">
          <span className="group-open:hidden">Ver más</span>
          <span className="hidden group-open:inline">Ocultar</span>
          <ChevronRight className="size-3.5 group-open:-rotate-90" aria-hidden />
        </span>
      </summary>
      {children}
    </details>
  );
}

function Dot({ code }: { code: string }) {
  return (
    <span className="flex items-center gap-2 text-[12px] font-bold text-heading">
      <span className="size-2.5 rounded-full" style={{ background: COUNTRY_COLORS[code] ?? FALLBACK_COLOR }} aria-hidden />
      {code}
    </span>
  );
}

function SectorName({ name, sub }: { name: string; sub?: string }) {
  const { icon: Icon, className } = sectorLook(name);
  return (
    <span className="flex min-w-0 items-center gap-2.5">
      <span className={cn('flex size-8 shrink-0 items-center justify-center rounded-lg', className)}>
        <Icon className="size-4" aria-hidden />
      </span>
      <span className="min-w-0">
        <span className="block truncate text-[13px] font-medium text-heading" title={name}>{name}</span>
        {sub && <span className="block text-[11px] text-muted-text">{sub}</span>}
      </span>
    </span>
  );
}

/** Indicadores de género: titulados y ocupados por sexo, sus brechas y el diagnóstico de paridad. */
export async function GenderView({ sp, tab }: { sp: SearchParams; tab: GenderTab }) {
  let kpis: Kpis, catalog;
  try {
    [kpis, catalog] = await Promise.all([getSectorKpis(), getCountries()]);
  } catch (e) {
    return <ErrorNote message={e instanceof Error ? e.message : 'Error inesperado al cargar los datos.'} />;
  }
  const copy = COPY[tab];
  const pctField: Field = copy.pct;
  const gapField: Field = copy.gap;
  const titulados = tab === 'titulados';
  const names = Object.fromEntries(catalog.map((c) => [c.iso3, c.name_es]));
  const country = catalog.some((c) => c.iso3 === sp.country) ? sp.country : undefined;
  const countries = catalog.map((c) => c.iso3).filter((c) => !country || c === country);
  const withData = kpis.items.filter((i) => i[pctField] != null);
  const years = [...new Set(withData.map((i) => i.anio))].sort((a, b) => b - a);
  const latest = years[0];
  const year = years.includes(Number(sp.anio)) ? Number(sp.anio) : undefined;
  const sectors = [...new Set(kpis.items.filter((i) => i.pct_mujeres_graduadas != null || i.pct_mujeres_ocupadas != null).map((i) => i.sector))]
    .filter((s) => s !== TOTAL)
    .sort((a, b) => a.localeCompare(b, 'es'));
  const chosen = sectors.includes(sp.sector_kpi ?? '') ? sp.sector_kpi : undefined;

  /** Por país y sector: la fila del año elegido o, sin año, la última que tiene el dato. */
  const pick = (c: string, s: string): Item | null =>
    withData.filter((i) => i.pais === c && i.sector === s && (!year || i.anio === year)).at(-1) ?? null;
  const last = (i: Item) =>
    titulados ? <DiagPill text={i.diagnostico_paridad} /> : <Pill className="bg-sector-tourism-soft text-heading">{percent(i.brecha_salarial_pct)}</Pill>;
  const lines = (keys: string[], at: (y: number, key: string) => Item | undefined, field: Field): ChartRow[] =>
    [...years]
      .reverse()
      .map((y) => {
        const row: ChartRow = { label: String(y) };
        for (const k of keys) row[k] = at(y, k)?.[field] ?? null;
        return row;
      })
      .filter((row) => keys.some((k) => row[k] != null));
  const indicators = (keys: string[], at: (y: number, key: string) => Item | undefined) => [
    { key: 'pct', label: copy.total, unit: 'percent', suffix: '%', rows: lines(keys, at, pctField) },
    { key: 'gap', label: copy.gapName, unit: 'number', suffix: ' pp', rows: lines(keys, at, gapField) },
    ...(titulados ? [] : [{ key: 'sal', label: 'Brecha salarial', unit: 'percent', suffix: '%', rows: lines(keys, at, 'brecha_salarial_pct') }]),
  ];
  const spanOf = (rows: ChartRow[]) => (rows.length ? `${rows[0].label}–${rows.at(-1)!.label}` : '');

  const shown: Item[] = [];
  let blocks: React.ReactNode[];

  if (chosen) {
    const items = countries.map((c) => pick(c, chosen)).filter((i): i is Item => !!i);
    shown.push(...items);
    const rows: Row[] = items
      .map((i) => ({ key: i.pais, label: <Dot code={i.pais} />, pct: i[pctField] as number, gap: i[gapField], last: last(i) }))
      .sort((a, b) => b.pct - a.pct);
    const pct = avg(items.map((i) => i[pctField]));
    const gap = avg(items.map((i) => i[gapField]));
    const sal = avg(items.map((i) => i.brecha_salarial_pct));
    const ind = indicators(countries, (y, c) => kpis.items.find((i) => i.pais === c && i.sector === chosen && i.anio === y));
    const series: ChartSeries[] = countries.map((c) => ({ key: c, label: c, color: COUNTRY_COLORS[c] ?? FALLBACK_COLOR }));
    const span = spanOf(ind[0].rows);
    blocks = [
      <div key={chosen}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <SectorName name={chosen} />
          <Summary
            kind="Sector"
            pct={pct}
            gap={gap}
            extra={titulados ? (
              <>Brecha: {points(gap)} <DiagPill text={parity(pct)} /></>
            ) : (
              <>Emp. {points(gap)} <span className="text-placeholder" aria-hidden>·</span> Sal. {sal == null ? '—' : percent(sal)}</>
            )}
          />
        </div>
        {rows.length ? (
          <Bars rows={rows} head="País" axis={copy.axis} gapHead={copy.gapHead} lastHead={copy.lastHead} ranked={false} />
        ) : (
          <p className="mt-4 flex items-center gap-2 text-sm text-muted-text"><Info className="size-4" aria-hidden /> No hay datos de {chosen} para este año.</p>
        )}
        {ind[0].rows.length > 0 && (
          <History span={span} open>
            <GenderHistory
              title={`${chosen}: % de mujeres entre ${copy.word} (${span})`}
              legend="País"
              series={series}
              indicators={ind}
              file={`genero-${tab}-${chosen}.csv`}
            />
          </History>
        )}
      </div>,
    ];
  } else {
    blocks = countries.map((c, n) => {
      const total = pick(c, TOTAL);
      const items = sectors.map((s) => pick(c, s)).filter((i): i is Item => !!i);
      shown.push(...items, ...(total ? [total] : []));
      const rows: Row[] = items
        .map((i) => ({
          key: i.sector,
          label: <SectorName name={i.sector} sub={titulados ? `${count(i.f)} M / ${count(i.m)} V` : undefined} />,
          pct: i[pctField] as number,
          gap: i[gapField],
          last: last(i),
        }))
        .sort((a, b) => b.pct - a.pct);
      const keys = items.length ? sectors : [TOTAL];
      const ind = indicators(keys, (y, s) => kpis.items.find((i) => i.pais === c && i.sector === s && i.anio === y));
      const series: ChartSeries[] = keys.map((s) => ({ key: s, label: s === TOTAL ? 'Total del país' : s, color: SECTOR_COLORS[s.toLowerCase()] ?? FALLBACK_COLOR }));
      const span = spanOf(ind[0].rows);
      const name = `${names[c] ?? c} (${c})`;
      return (
        <div key={c} className={cn(n > 0 && 'border-t border-card-border pt-6')}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Dot code={c} />
            {total && (
              <Summary
                kind="País"
                pct={total[pctField] ?? null}
                gap={total[gapField] ?? null}
                extra={titulados ? (
                  <>Brecha: {points(total[gapField])} <DiagPill text={total.diagnostico_paridad} /></>
                ) : (
                  <>Emp. {points(total[gapField])} <span className="text-placeholder" aria-hidden>·</span> Sal. {percent(total.brecha_salarial_pct)}</>
                )}
              />
            )}
          </div>
          {rows.length ? (
            <Bars rows={rows} head="Sector" axis={copy.axis} gapHead={copy.gapHead} lastHead={copy.lastHead} ranked />
          ) : total ? (
            <div className="mt-4 flex gap-3 rounded-xl border border-info-soft bg-info-soft/40 p-4 text-[12.5px] leading-relaxed text-body">
              <Info className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden />
              <div>
                <p className="flex flex-wrap items-center gap-2 text-[14px] font-semibold text-heading">
                  {name} · Información de cobertura
                  <span className="rounded-md bg-info-soft px-2 py-0.5 text-[11.5px] font-medium text-brand">Total consolidado nacional</span>
                </p>
                <p className="mt-1">
                  <strong className="font-semibold text-heading">Desglose sectorial no disponible en fuentes oficiales.</strong> {names[c] ?? c} publica el sexo de las personas {titulados ? 'tituladas' : 'ocupadas'} solo para el total del país ({percent(total[pctField])} de mujeres · Brecha: {points(total[gapField])}). Para ver el detalle por sector, consultá Chile y Uruguay.
                </p>
              </div>
            </div>
          ) : (
            <p className="mt-4 flex items-center gap-2 text-sm text-muted-text"><Info className="size-4" aria-hidden /> No hay datos de {names[c] ?? c} para este año.</p>
          )}
          {ind[0].rows.length > 0 && (
            <History span={span} open={n === 0 && countries.length === 1}>
              <GenderHistory
                title={`${name}: % de mujeres entre ${copy.word}${items.length ? ' por sector' : ''} (${span})`}
                legend={items.length ? 'Sector' : 'Serie'}
                series={series}
                indicators={ind}
                file={`genero-${tab}-${c}.csv`}
              />
            </History>
          )}
        </div>
      );
    });
  }

  const columns = titulados
    ? ['País', 'Sector', 'Año', 'Mujeres', 'Varones', 'No binario', '% mujeres', 'Brecha (pp)', 'Diagnóstico']
    : ['País', 'Sector', 'Año', '% mujeres', 'Brecha de empleo (pp)', 'Brecha salarial (%)', 'Diagnóstico'];
  const table = {
    columns,
    rows: shown.map((i) =>
      titulados
        ? [i.pais, i.sector, i.anio, count(i.f), count(i.m), i.nb ? count(i.nb) : '—', percent(i.pct_mujeres_graduadas), points(i.brecha_graduados_pct), i.diagnostico_paridad ?? '—']
        : [i.pais, i.sector, i.anio, percent(i.pct_mujeres_ocupadas), points(i.brecha_empleo_pct), percent(i.brecha_salarial_pct), i.diagnostico_empleo ?? '—'],
    ),
  };
  const updated = shown.length ? String(Math.max(...shown.map((i) => i.anio))) : null;

  return (
    <>
      <FilterPanel className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <FilterLabel className="w-20">Países</FilterLabel>
            <CountryFilter countries={catalog} value={country ?? ''} />
          </div>
          <div className="flex min-w-0 items-center gap-2.5">
            <UrlSelect
              name="anio"
              label="Año"
              value={year && year !== latest ? String(year) : ''}
              options={years.map((y) => ({
                value: y === latest ? '' : String(y),
                label: y === latest && !titulados ? `${y} (Último con datos completos)` : String(y),
              }))}
            />
            <Link
              href={`?tab=${tab}`}
              scroll={false}
              aria-label="Limpiar filtros"
              title="Limpiar filtros"
              className="flex size-9 items-center justify-center rounded-lg border border-card-border bg-canvas text-label hover:border-line hover:text-heading focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
            >
              <RefreshCw className="size-4" aria-hidden />
            </Link>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <FilterLabel className="w-20">Sectores</FilterLabel>
          <SectorChips sp={{ ...sp, tab }} sectors={sectors} value={chosen} />
        </div>
      </FilterPanel>

      <section className="rounded-xl bg-info-soft/60 px-6 py-5 text-[12.5px] leading-relaxed text-body">
        <p className="flex items-center gap-2 text-[14px] font-semibold text-brand">
          <Info className="size-4.5" aria-hidden /> Cómo leerlo
        </p>
        <p className="mt-1.5 pl-6.5">{kpis.genero_nota}</p>
      </section>

      <ChartCard
        title={copy.title}
        subtitle={copy.text}
        table={shown.length ? table : undefined}
        downloadName={`genero-${tab}.csv`}
        sourceName={copy.source}
        updatedAt={updated}
        methodologyHref="/metodologia/fuentes"
      >
        {shown.length === 0 ? (
          <p className="flex items-center gap-2 py-6 text-sm text-muted-text">
            <Info className="size-4" aria-hidden /> Todavía no hay datos de {copy.word} por sexo para mostrar.
          </p>
        ) : (
          <div className="space-y-6 border-t border-card-border pt-5">{blocks}</div>
        )}
      </ChartCard>
    </>
  );
}
