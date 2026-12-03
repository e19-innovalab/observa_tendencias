import Link from 'next/link';
import {
  Activity,
  Check,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Info,
  MonitorPlay,
  Plane,
  RefreshCw,
  Zap,
  createLucideIcon,
  type LucideIcon,
} from 'lucide-react';
import { CountryFilter } from '@/components/data/CountryFilter';
import { UrlSelect } from '@/components/data/UrlSelect';
import { FilterLabel, FilterPanel } from '@/components/ui/filters/FilterPanel';
import { cn } from '@/lib/utils';
import { ProjectionChart, type ProjectionRow } from '@/components/ui/charts/ProjectionChart';
import { TrendLineChart } from '@/components/ui/charts/TrendLineChart';
import { COUNTRY_COLORS, FALLBACK_COLOR } from '@/components/ui/charts/chartTheme';
import { ChipGroup, SelectParam } from '@/components/data/UrlControls';
import { ErrorNote } from '@/components/data/ui';
import { getCountries } from '@/lib/api/panorama';
import { getSectorKpis } from '@/lib/api/graduatesExtended';

type SearchParams = { country?: string; anio?: string; sector_kpi?: string };
type Kpis = Awaited<ReturnType<typeof getSectorKpis>>;
type Item = Kpis['items'][number];
type CepItem = Kpis['cep_xxi'][number];
type CepField = 'puestos' | 'pct_mujeres' | 'salario_usd' | 'salario_usd_ppa' | 'salario_ars' | 'indice_real';
type NumericField =
  | 'densidad'
  | 'ocupados'
  | 'pct_mujeres_graduadas'
  | 'pct_mujeres_ocupadas'
  | 'salario_mujeres'
  | 'salario_varones'
  | 'brecha_salarial_pct'
  | 'graduados';

const one = new Intl.NumberFormat('es-AR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const whole = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 0 });
const TOTAL = 'Total';

/** Filas por sector y columnas por país: el valor del año elegido o el último de cada celda. */
function SectorTable({
  sectors,
  countries,
  cell,
  columns,
}: {
  sectors: string[];
  countries: string[];
  cell: (sector: string, country: string, column: string) => { text: string; year?: number } | null;
  columns: { key: string; label: string }[];
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[40rem] text-sm">
        <thead className="bg-surface-2 text-left text-[10.5px] font-bold tracking-[0.08em] text-label uppercase">
          <tr>
            <th scope="col" className="sticky left-0 bg-surface-2 px-4 py-3">
              Sector
            </th>
            {countries.flatMap((c) =>
              columns.map((col) => (
                <th key={`${c}-${col.key}`} scope="col" className="px-3 py-3 text-right">
                  {c}
                  {col.label ? ` · ${col.label}` : ''}
                </th>
              )),
            )}
          </tr>
        </thead>
        <tbody className="divide-y divide-card-border">
          {sectors.map((s) => (
            <tr key={s} className={s === TOTAL ? 'bg-surface-2 font-semibold' : 'hover:bg-surface'}>
              <th
                scope="row"
                className={`sticky left-0 px-4 py-3 text-left font-medium text-heading ${s === TOTAL ? 'bg-surface-2' : 'bg-canvas'}`}
              >
                {s}
              </th>
              {countries.flatMap((c) =>
                columns.map((col) => {
                  const v = cell(s, c, col.key);
                  return (
                    <td key={`${c}-${col.key}`} className="px-3 py-3 text-right">
                      {v ? v.text : '—'}
                      {v?.year && (
                        <span className="block text-[11px] font-normal text-muted-text">{v.year}</span>
                      )}
                    </td>
                  );
                }),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Section({ title, text, children }: { title: string; text: string; children: React.ReactNode }) {
  return (
    <section className="overflow-hidden rounded-xl border border-card-border bg-canvas">
      <div className="border-b border-card-border p-5">
        <h2 className="text-lg font-semibold text-heading">{title}</h2>
        <p className="mt-1 text-sm text-muted-text">{text}</p>
      </div>
      {children}
    </section>
  );
}

export const HeadGear = createLucideIcon('head-gear', [
  ['path', { d: 'M9 21v-3.6A7 7 0 1 1 19 11l1.6 2.6a.6.6 0 0 1-.5.9H19v2.5a2 2 0 0 1-2 2h-2v2', key: 'head' }],
  ['circle', { cx: '12.5', cy: '10', r: '1.6', key: 'hub' }],
  ['path', { d: 'M12.5 6.9v1.5M12.5 11.6v1.5M9.4 10h1.5M14.1 10h1.5M10.3 7.8l1 1M13.7 11.2l1 1M10.3 12.2l1-1M13.7 8.8l1-1', key: 'teeth' }],
]);

const SECTOR_LOOK: Record<string, { icon: LucideIcon; className: string }> = {
  'economía del conocimiento': { icon: HeadGear, className: 'bg-sector-knowledge-soft text-sector-knowledge' },
  energía: { icon: Zap, className: 'bg-sector-energy-soft text-sector-energy' },
  salud: { icon: Activity, className: 'bg-sector-health-soft text-sector-health' },
  tecnología: { icon: MonitorPlay, className: 'bg-sector-tech-soft text-sector-tech' },
  turismo: { icon: Plane, className: 'bg-sector-tourism-soft text-sector-tourism' },
};
export const sectorLook = (name: string) =>
  SECTOR_LOOK[name.toLowerCase()] ?? { icon: Activity, className: 'bg-surface-2 text-brand' };

const TAB_COPY = {
  densidad: {
    title: 'Densidad profesional',
    text: 'Titulados del año por cada 1.000 personas ocupadas en el sector. Alto significa que se forma mucha gente en relación con el empleo actual. Es aproximada: en Energía compara carreras que incluyen electricidad y minería con el empleo de electricidad y gas, así que no se lee como valor absoluto.',
    source: 'Mi Futuro (SIES Chile), Anuarios DIU y MEC; empleo de la OIT',
  },
  ocupados: {
    title: 'Personas ocupadas',
    text: 'Personas ocupadas por sector según la OIT. Un sector de Economía del conocimiento incluye Información y comunicación, que también es Tecnología, así que los sectores no se suman.',
    source: 'OIT (ILOSTAT)',
  },
} as const;

export function SectorChips({
  sp,
  sectors,
  value,
  param = 'sector_kpi',
  codes,
  reset = [],
}: {
  sp: Record<string, string | undefined>;
  sectors: string[];
  value?: string;
  param?: string;
  codes?: string[];
  reset?: string[];
}) {
  const href = (next?: string) => {
    const params = new URLSearchParams(
      Object.entries(sp).filter((e): e is [string, string] => typeof e[1] === 'string'),
    );
    for (const key of reset) params.delete(key);
    if (next) params.set(param, next);
    else params.delete(param);
    return `?${params.toString()}`;
  };
  const pill =
    'inline-flex items-center gap-2 rounded-lg border text-[12.5px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus';
  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Sectores">
      <Link
        href={href()}
        scroll={false}
        aria-pressed={!value}
        className={cn(
          pill,
          'px-3.5 py-1.5',
          !value ? 'border-brand bg-brand font-semibold text-white' : 'border-card-border bg-canvas text-body hover:border-line',
        )}
      >
        Todos ({sectors.length})
        {!value && <Check className="size-3.5" aria-hidden />}
      </Link>
      {sectors.map((s, i) => {
        const code = codes?.[i] ?? s;
        const active = value === code;
        const { icon: Icon, className } = sectorLook(s);
        return (
          <Link
            key={code}
            href={href(code)}
            scroll={false}
            aria-pressed={active}
            className={cn(
              pill,
              'overflow-hidden pr-3',
              active ? 'border-brand bg-brand/8 font-semibold text-brand' : 'border-card-border bg-canvas text-body hover:border-line',
            )}
          >
            <span className={cn('flex size-[30px] items-center justify-center', className)}>
              <Icon className="size-4" aria-hidden />
            </span>
            {s}
            {active && <Check className="size-3.5" aria-hidden />}
          </Link>
        );
      })}
    </div>
  );
}

function TabTable({
  sectors,
  countries,
  cell,
}: {
  sectors: string[];
  countries: string[];
  cell: (sector: string, country: string) => { text: string; year: number } | null;
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[32rem] text-sm">
        <thead className="bg-surface-2 text-[10.5px] font-bold tracking-[0.08em] text-label uppercase">
          <tr>
            <th scope="col" className="px-5 py-3.5 text-left">
              Sector
            </th>
            {countries.map((c) => (
              <th key={c} scope="col" className="px-5 py-3.5 text-right">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-card-border">
          {sectors.map((s) => {
            const total = s === TOTAL;
            return (
              <tr key={s} className={total ? 'bg-brand/6' : 'hover:bg-surface'}>
                <th
                  scope="row"
                  className={cn('px-5 py-3 text-left text-heading', total ? 'font-semibold' : 'font-medium')}
                >
                  {s}
                </th>
                {countries.map((c) => {
                  const v = cell(s, c);
                  return (
                    <td key={c} className={cn('px-5 py-3 text-right text-heading', total && 'font-semibold')}>
                      {v ? v.text : <span className="text-muted-text">—</span>}
                      {v && <span className="block text-[11px] font-normal text-muted-text">{v.year}</span>}
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export async function SectorKpisView({
  sp,
  mode = 'all',
}: {
  sp: SearchParams;
  /** Acota la vista a una de las pestañas de Sectores. */
  mode?: 'all' | 'densidad' | 'ocupados';
}) {
  let kpis: Kpis, catalog;
  try {
    [kpis, catalog] = await Promise.all([getSectorKpis(), getCountries()]);
  } catch (e) {
    return (
      <ErrorNote
        message={e instanceof Error ? e.message : 'Error inesperado al cargar los datos.'}
      />
    );
  }
  const countryOptions = catalog.map((c) => ({ value: c.iso3, label: c.name_es }));
  const country = countryOptions.some((o) => o.value === sp.country) ? sp.country : undefined;
  const countries = countryOptions.map((o) => o.value).filter((c) => !country || c === country);
  const years = [...new Set(kpis.items.map((i) => i.anio))].sort((a, b) => b - a);
  const year = years.includes(Number(sp.anio)) ? Number(sp.anio) : undefined;
  const sectors = [...new Set(kpis.items.map((i) => i.sector))]
    .filter((s) => s !== TOTAL)
    .sort((a, b) => a.localeCompare(b, 'es'));
  const allSectors = [...sectors, TOTAL];
  const sector = allSectors.includes(sp.sector_kpi ?? '') ? sp.sector_kpi! : TOTAL;

  const byKey = new Map<string, Item>(kpis.items.map((i) => [`${i.pais}|${i.sector}|${i.anio}`, i]));
  /** La fila del año elegido o, sin año, la última con dato en ese campo. */
  const pick = (c: string, s: string, field: NumericField): Item | null => {
    if (year) {
      const row = byKey.get(`${c}|${s}|${year}`);
      return row && row[field] != null ? row : null;
    }
    return kpis.items.filter((i) => i.pais === c && i.sector === s && i[field] != null).at(-1) ?? null;
  };
  const cellFor =
    (field: NumericField, format: (v: number) => string) => (s: string, c: string) => {
      const row = pick(c, s, field);
      return row ? { text: format(row[field] as number), year: year ? undefined : row.anio } : null;
    };
  /** Una línea por país para el sector elegido. */
  const lineRows = (field: NumericField) =>
    [...years]
      .reverse()
      .map((y) => {
        const row: Record<string, string | number | null> = { label: String(y) };
        for (const c of countries) {
          const value = byKey.get(`${c}|${sector}|${y}`)?.[field];
          row[c] = value ?? null;
        }
        return row;
      })
      .filter((row) => countries.some((c) => row[c] !== null));
  const lineSeries = countries.map((c) => ({ key: c, label: c, color: COUNTRY_COLORS[c] ?? FALLBACK_COLOR }));
  const percent = (v: number) => `${one.format(v)}%`;
  const number = (v: number) => whole.format(v);

  if (mode !== 'all') {
    const copy = TAB_COPY[mode];
    const field: NumericField = mode === 'densidad' ? 'densidad' : 'ocupados';
    const format = mode === 'densidad' ? (v: number) => one.format(v) : number;
    const chosen = sectors.includes(sp.sector_kpi ?? '') ? sp.sector_kpi : undefined;
    const rows = chosen ? [chosen, TOTAL] : allSectors;
    const cell = (s: string, c: string) => {
      const row = kpis.items
        .filter((i) => i.pais === c && i.sector === s && i[field] != null && (!year || i.anio <= year))
        .at(-1);
      return row ? { text: format(row[field] as number), year: row.anio } : null;
    };
    const history = lineRows(field);
    const historySeries = lineSeries.filter((s) => history.some((row) => row[s.key] !== null));
    const span = history.length > 0 ? `${history[0].label}–${history.at(-1)!.label}` : '';
    const latest = years[0];
    const resetParams = new URLSearchParams({ tab: mode });

    return (
      <>
        <FilterPanel className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <FilterLabel className="w-20">Países</FilterLabel>
              <CountryFilter countries={catalog} value={country ?? ''} />
            </div>
            <div className="flex items-center gap-2.5">
              <UrlSelect
                name="anio"
                label="Año"
                value={year && year !== latest ? String(year) : ''}
                options={years.map((y) => ({
                  value: y === latest ? '' : String(y),
                  label: y === latest ? `${y} (Último con datos completos)` : String(y),
                }))}
              />
              <Link
                href={`?${resetParams.toString()}`}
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
            <SectorChips sp={sp} sectors={sectors} value={chosen} />
          </div>
        </FilterPanel>

        <section className="rounded-xl bg-info-soft/60 px-6 py-5 text-[12.5px] leading-relaxed text-body">
          <p className="flex items-center gap-2 text-[14px] font-semibold text-brand">
            <Info className="size-4.5" aria-hidden /> Alcance
          </p>
          <p className="mt-1.5 pl-6.5">{kpis.nota}</p>
        </section>

        <section className="overflow-hidden rounded-xl border border-card-border bg-canvas">
          <div className="px-6 pt-6">
            <div className="border-b border-card-border pb-4">
              <h2 className="text-[18px] leading-tight font-semibold text-heading">{copy.title}</h2>
              <p className="mt-1.5 max-w-2xl text-[12.5px] text-muted-text">{copy.text}</p>
            </div>
            <div className="mt-5">
              <TabTable sectors={rows} countries={countries} cell={cell} />
            </div>

            {mode === 'densidad' && history.length > 0 && (
              <details open className="group mt-5 overflow-hidden rounded-xl border border-card-border">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-3.5 text-[14px] text-heading hover:bg-surface [&::-webkit-details-marker]:hidden">
                  <span className="flex items-center gap-2">
                    <ChevronDown className="size-4 -rotate-90 transition-transform group-open:rotate-0" aria-hidden />
                    Ver evolución histórica ({span})
                  </span>
                  <span className="flex items-center gap-1 text-[12.5px] text-body">
                    <span className="group-open:hidden">Mostrar</span>
                    <span className="hidden group-open:inline">Ocultar</span>
                    <ChevronUp className="size-3.5 rotate-180 group-open:rotate-0" aria-hidden />
                  </span>
                </summary>
                <div className="border-t border-card-border bg-surface/60 p-5">
                  <h3 className="text-[15px] font-semibold text-heading">
                    {sector}: titulados por cada 1.000 ocupados
                  </h3>
                  <p className="mt-3 mb-2 flex flex-wrap items-center gap-4 text-[10.5px] font-bold tracking-[0.08em] text-label uppercase">
                    País:
                    {historySeries.map((s) => (
                      <span key={s.key} className="flex items-center gap-1.5 tracking-normal text-heading">
                        <span className="h-0.5 w-4 rounded" style={{ background: s.color }} aria-hidden />
                        {s.label}
                      </span>
                    ))}
                  </p>
                  <div className="rounded-lg bg-canvas p-3">
                    <TrendLineChart data={history} series={historySeries} unit="number" />
                  </div>
                </div>
              </details>
            )}
          </div>

          <p className="mt-6 flex flex-wrap items-center justify-end gap-x-3 gap-y-1 border-t border-card-border bg-surface/60 px-6 py-3 text-[11.5px] text-muted-text">
            <span>
              <strong className="font-semibold text-body">Fuente:</strong> {copy.source}
            </span>
            <span aria-hidden>·</span>
            <Link href="/metodologia/fuentes" className="inline-flex items-center gap-1 font-semibold text-link hover:underline">
              Ver metodología <ExternalLink className="size-3" aria-hidden />
            </Link>
          </p>
        </section>
      </>
    );
  }

  // Proyección: titulados observados y proyectados del sector, en los países que la tienen.
  const projectionCountries = [...new Set(kpis.proyecciones.filter((p) => p.sector === sector).map((p) => p.pais))].filter(
    (c) => countries.includes(c),
  );
  const projectionCharts = projectionCountries.map((c) => {
    const observed = kpis.items.filter((i) => i.pais === c && i.sector === sector && i.graduados != null);
    const projected = kpis.proyecciones.filter((p) => p.pais === c && p.sector === sector);
    const rows: ProjectionRow[] = [
      ...observed.map((o, i) => ({
        anio: o.anio,
        observado: o.graduados as number,
        ...(i === observed.length - 1 ? { union: o.graduados as number } : {}),
      })),
      ...projected.map((p, i) => ({
        anio: p.anio,
        valor: p.valor,
        banda: [p.limite_inferior ?? p.valor, p.limite_superior ?? p.valor] as [number, number],
        ...(i === 0 ? { union: p.valor } : {}),
      })),
    ];
    return { country: c, rows };
  });

  // CEP-XXI: las filas vienen ordenadas por sector y año.
  const cepCell =
    (field: CepField, format: (v: number) => string) => (s: string) => {
      const rows = kpis.cep_xxi.filter((i) => i.sector === s && i[field] != null && (!year || i.anio === year));
      const row: CepItem | undefined = rows.at(-1);
      return row ? { text: format(row[field] as number), year: year ? undefined : row.anio } : null;
    };
  const cepColumns: { key: CepField; label: string; format: (v: number) => string }[] = [
    { key: 'puestos', label: 'Puestos', format: number },
    { key: 'pct_mujeres', label: '% mujeres', format: percent },
    { key: 'salario_usd', label: 'USD', format: (v) => `USD ${whole.format(v)}` },
    { key: 'salario_usd_ppa', label: 'USD PPA', format: (v) => `USD PPA ${whole.format(v)}` },
    { key: 'salario_ars', label: 'Pesos', format: (v) => `$ ${whole.format(v)}` },
    { key: 'indice_real', label: `Salario real (${kpis.cep_base} = 100)`, format: (v) => one.format(v) },
  ];
  const cepLine = (field: CepField) =>
    kpis.cep_xxi
      .filter((i) => i.sector === sector && i[field] != null)
      .map((i) => ({ label: String(i.anio), ARG: i[field] as number }));
  const cepSeries = (label: string) => [{ key: 'ARG', label, color: COUNTRY_COLORS.ARG ?? FALLBACK_COLOR }];

  return (
    <>
      <section className="rounded-xl border border-card-border bg-canvas p-4">
        <ChipGroup name="country" label="País" value={country ?? ''} options={countryOptions} />
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <SelectParam
            name="anio"
            label="Año de las tablas"
            value={year ? String(year) : ''}
            placeholder="Último con datos"
            options={years.map((y) => ({ value: String(y), label: String(y) }))}
          />
          <SelectParam
            name="sector_kpi"
            label="Sector de los gráficos"
            value={sector}
            options={allSectors.map((s) => ({ value: s, label: s }))}
          />
        </div>
      </section>

      <section className="rounded-xl border border-card-border bg-rail p-4 text-sm text-body">
        <p className="flex items-center gap-2 font-semibold text-heading">
          <Info className="size-4" aria-hidden /> Alcance
        </p>
        <p className="mt-1">{kpis.nota}</p>
      </section>

      {(mode === 'all' || mode === 'densidad') && (
        <Section
          title="Densidad profesional"
          text="Titulados del año por cada 1.000 personas ocupadas en el sector. Alto significa que se forma mucha gente en relación con el empleo actual. Es aproximada: en Energía compara carreras que incluyen electricidad y minería con el empleo de electricidad y gas, así que no se lee como valor absoluto."
        >
          <SectorTable
            sectors={allSectors}
            countries={countries}
            columns={[{ key: 'v', label: '' }]}
            cell={cellFor('densidad', (v) => one.format(v))}
          />
          <div className="border-t border-card-border p-5">
            <h3 className="mb-2 text-sm font-semibold text-heading">
              {sector}: titulados por cada 1.000 ocupados
            </h3>
            <TrendLineChart data={lineRows('densidad')} series={lineSeries} unit="number" />
          </div>
        </Section>
      )}

      {mode === 'all' && (
        <Section
          title="Salarios y brecha salarial"
          text="Ingreso mensual promedio de las personas asalariadas en dólares a paridad de poder adquisitivo (OIT). La brecha es cuánto menos ganan las mujeres que los varones; negativa significa que ganan más. Compara promedios sin ajustar por ocupación ni horas, y en sectores chicos puede variar mucho."
        >
          <SectorTable
            sectors={allSectors}
            countries={countries}
            columns={[
              { key: 'f', label: 'Mujeres' },
              { key: 'm', label: 'Varones' },
              { key: 'b', label: 'Brecha' },
            ]}
            cell={(s, c, col) =>
              col === 'f'
                ? cellFor('salario_mujeres', number)(s, c)
                : col === 'm'
                  ? cellFor('salario_varones', number)(s, c)
                  : cellFor('brecha_salarial_pct', percent)(s, c)
            }
          />
          <div className="border-t border-card-border p-5">
            <h3 className="mb-2 text-sm font-semibold text-heading">{sector}: brecha salarial por año</h3>
            <TrendLineChart data={lineRows('brecha_salarial_pct')} series={lineSeries} unit="percent" />
          </div>
        </Section>
      )}

      {(mode === 'all' || mode === 'ocupados') && (
        <Section
          title="Personas ocupadas"
          text="Personas ocupadas por sector según la OIT. Un sector de Economía del conocimiento incluye Información y comunicación, que también es Tecnología, así que los sectores no se suman."
        >
          <SectorTable
            sectors={allSectors}
            countries={countries}
            columns={[{ key: 'v', label: '' }]}
            cell={cellFor('ocupados', number)}
          />
        </Section>
      )}

      {mode === 'all' && (!country || country === 'ARG') && kpis.cep_xxi.length > 0 && (
        <Section title="Argentina: empleo privado registrado y salarios (CEP-XXI)" text={kpis.cep_nota}>
          {kpis.dolar_oficial && (
            <p className="border-b border-card-border px-5 py-3 text-sm text-body">
              {kpis.dolar_oficial.nombre}:{' '}
              <strong>
                $ {new Intl.NumberFormat('es-AR', { maximumFractionDigits: 2 }).format(kpis.dolar_oficial.valor)}
              </strong>{' '}
              del <strong>{kpis.dolar_oficial.fecha.split('-').reverse().join('/')}</strong>.
            </p>
          )}
          <SectorTable
            sectors={allSectors}
            countries={['ARG']}
            columns={cepColumns.map(({ key, label }) => ({ key, label }))}
            cell={(s, _c, col) => {
              const column = cepColumns.find((c) => c.key === col);
              return column ? cepCell(column.key, column.format)(s) : null;
            }}
          />
          <div className="grid gap-6 border-t border-card-border p-5 lg:grid-cols-2">
            <div>
              <h3 className="mb-2 text-sm font-semibold text-heading">{sector}: puestos de trabajo</h3>
              <TrendLineChart data={cepLine('puestos')} series={cepSeries('Puestos')} unit="number" />
            </div>
            <div>
              <h3 className="mb-2 text-sm font-semibold text-heading">
                {sector}: salario real ({kpis.cep_base} = 100)
              </h3>
              <TrendLineChart data={cepLine('indice_real')} series={cepSeries('Salario real')} unit="number" />
            </div>
          </div>
        </Section>
      )}

      {mode === 'all' && (
        <Section
          title="Titulados por sector, con proyección"
          text="Serie de titulados del sector y proyección orientativa. Solo hay proyección con al menos 12 años de historia sin huecos, por eso hoy es solo para Chile. Elegí el sector arriba."
        >
          {projectionCharts.length === 0 ? (
            <p className="p-5 text-sm text-muted-text">
              No hay proyección para {sector} con estos filtros. Probá con un sector y Chile.
            </p>
          ) : (
            projectionCharts.map((chart) => (
              <div key={chart.country} className="p-5">
                <h3 className="mb-2 text-sm font-semibold text-heading">
                  {sector} · {chart.country}
                </h3>
                <ProjectionChart data={chart.rows} color={COUNTRY_COLORS[chart.country] ?? FALLBACK_COLOR} />
              </div>
            ))
          )}
        </Section>
      )}
    </>
  );
}
