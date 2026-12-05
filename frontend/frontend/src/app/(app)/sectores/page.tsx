import { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import {
  Activity,
  MonitorPlay,
  Plane,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import { CountryFilter } from '@/components/data/CountryFilter';
import { PageSkeleton } from '@/components/data/PageSkeleton';
import { HeadGear, SectorKpisView } from '@/components/data/SectorKpisView';
import { PageHero } from '@/components/ui/layout/PageHero';
import {
  ChartLayout,
  ErrorNote,
  Eyebrow,
  Page,
  RailCard,
  SourceLine,
  Stat,
  buttonCls,
} from '@/components/data/ui';
import { UrlSeg } from '@/components/data/UrlSeg';
import { FilterLabel, FilterPanel } from '@/components/ui/filters/FilterPanel';
import { HowCalculated } from '@/components/methodology/HowCalculated';
import { IseWeightsCard } from '@/components/methodology/IseWeightsCard';
import { SectionTabs } from '@/components/ui/navigation/SectionTabs';
import { ApiError } from '@/lib/api/client';
import { getSectorSummaries } from '@/lib/api/employability';
import { getCountries, getSectors } from '@/lib/api/panorama';
import type { Country, Sector, SectorsPage } from '@/lib/schemas/api';
import { cn } from '@/lib/utils';
import { formatIndex01, formatNumber, formatScore, formatUsd } from '@/lib/utils/format';

export const metadata: Metadata = { title: 'Sectores' };

type SearchParams = {
  country?: string;
  sector?: string;
  year?: string;
  tab?: string;
  anio?: string;
  sector_kpi?: string;
};

const TABS = [
  { id: 'ise', label: 'Índice de empleabilidad (ISE) sectorial' },
  { id: 'densidad', label: 'Densidad profesional' },
  { id: 'ocupados', label: 'Personas ocupadas' },
];

const YEARS_OFFERED = 3;

const hero = (
  <PageHero
    compact
    title="Sectores"
    description="Explora qué sectores productivos concentran mayor empleo, mejor empleabilidad y distinta densidad de personas tituladas para orientar decisiones laborales y formativas."
  />
);

const SECTOR_STYLE: Record<string, { icon: LucideIcon; className: string }> = {
  technology: { icon: MonitorPlay, className: 'bg-sector-tech-soft text-sector-tech' },
  energy: { icon: Zap, className: 'bg-sector-energy-soft text-sector-energy' },
  health: { icon: Activity, className: 'bg-sector-health-soft text-sector-health' },
  knowledge_economy: {
    icon: HeadGear,
    className: 'bg-sector-knowledge-soft text-sector-knowledge',
  },
  tourism: { icon: Plane, className: 'bg-sector-tourism-soft text-sector-tourism' },
};

const DEFAULT_SECTOR_STYLE = { icon: Activity, className: 'bg-surface-2 text-brand' };

const clamp = (value: number) => Math.max(0, Math.min(100, value));

function countryCodes(sp: SearchParams): string[] | undefined {
  return sp.country && sp.country !== 'all' ? [sp.country] : undefined;
}

function sectorHref(sp: SearchParams, sectorCode: string): string {
  const params = new URLSearchParams();
  if (sp.country && sp.country !== 'all') params.set('country', sp.country);
  if (sp.year) params.set('year', sp.year);
  params.set('sector', sectorCode);
  return `/sectores?${params.toString()}`;
}

function signedPoints(value: number): string {
  return `${value > 0 ? '+' : ''}${formatNumber(value, 1)}`;
}

export default function SectoresPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  return (
    <>
      {hero}
      <Suspense fallback={<PageSkeleton />}>
        <SectoresContent searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function SectoresContent({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams;
  const tab: 'ise' | 'densidad' | 'ocupados' =
    sp.tab === 'densidad' || sp.tab === 'ocupados' ? sp.tab : 'ise';

  let countries: Country[] = [];
  let sectors: Sector[] = [];
  try {
    [countries, sectors] = await Promise.all([getCountries(), getSectors()]);
  } catch (error) {
    return (
      <ErrorNote
        message={
          error instanceof ApiError ? error.message : 'Error inesperado al cargar los catálogos.'
        }
      />
    );
  }

  if (sectors.length === 0) {
    return <ErrorNote message="No hay sectores disponibles en este momento." />;
  }

  const tabs = <SectionTabs tabs={TABS} active={tab} />;

  if (tab !== 'ise') {
    return (
      <Page>
        <div className="space-y-6">
          {tabs}
          <Suspense
            fallback={
              <p className="rounded-xl border border-dashed border-card-border bg-rail px-4 py-10 text-center text-[12.5px] text-muted-text">
                Cargando indicadores sectoriales…
              </p>
            }
          >
            <SectorKpisView sp={sp} mode={tab} />
          </Suspense>
        </div>
      </Page>
    );
  }

  let data: SectorsPage;
  try {
    const year =
      sp.year && /^\d{4}$/.test(sp.year) ? Number(sp.year) : undefined;
    data = await getSectorSummaries({ countries: countryCodes(sp), year });
  } catch (error) {
    return (
      <ErrorNote
        message={
          error instanceof ApiError ? error.message : 'Error inesperado al cargar los datos.'
        }
      />
    );
  }

  const names = Object.fromEntries(countries.map((country) => [country.iso3, country.name_es]));
  const items = [...data.items].sort(
    (a, b) => (b.average_score ?? -1) - (a.average_score ?? -1),
  );
  const selected = items.find((item) => item.sector_code === sp.sector) ?? items[0];
  const average = data.regional_average;
  const scope =
    sp.country && sp.country !== 'all' ? (names[sp.country] ?? sp.country) : 'los 3 países';
  const years = data.available_years.slice(-YEARS_OFFERED);
  const latestYear = data.available_years.at(-1);
  const yearOptions = years.map((value) => ({
    value: value === latestYear ? '' : String(value),
    label: String(value),
  }));
  const yearValue =
    sp.year && data.available_years.includes(Number(sp.year)) ? sp.year : '';

  const salaryUsd = selected?.salary_usd_average ?? null;
  const salaryPpp = selected?.salary_ppp_average ?? null;

  return (
    <Page>
      <div className="space-y-4">
        {tabs}

        <FilterPanel>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <FilterLabel>Países</FilterLabel>
              <CountryFilter
                countries={countries}
                value={sp.country && sp.country !== 'all' ? sp.country : ''}
              />
            </div>
            {yearOptions.length > 1 && (
              <div className="flex flex-wrap items-center gap-2.5">
                <FilterLabel>Año</FilterLabel>
                <UrlSeg name="year" label="Año" value={yearValue} options={yearOptions} reset={[]} />
              </div>
            )}
          </div>
        </FilterPanel>

        <ChartLayout
          stickyRail
          chart={
            items.length === 0 ? (
              <p className="py-24 text-center text-sm text-muted-text">
                No hay datos del ISE sectorial para esta combinación de filtros.
              </p>
            ) : (
              <>
                <div className="mb-4 border-b border-card-border pb-4">
                  <h2 className="text-[18px] leading-tight font-semibold text-heading">
                    ¿Qué sector ofrece mejor empleabilidad?
                  </h2>
                  <p className="mt-1.5 text-[12.5px] text-muted-text">
                    Promedio del ISE (0 a 100) de las ocupaciones de cada sector · {scope}
                    {data.year ? ` · ${data.year}` : ''}
                  </p>
                </div>
                <div className="grid grid-cols-[1fr_auto] gap-4 px-3 pb-2 text-[10.5px] font-bold tracking-[0.08em] text-label uppercase sm:grid-cols-[minmax(6.5rem,200px)_minmax(4rem,1fr)_5.5rem]">
                  <span>Sector</span>
                  <span className="hidden sm:block" />
                  <span className="text-right">ISE · Cambio</span>
                </div>
                <ul className="flex flex-col gap-1">
                  {items.map((item) => {
                    const on = item.sector_code === selected?.sector_code;
                    const style = SECTOR_STYLE[item.sector_code] ?? DEFAULT_SECTOR_STYLE;
                    const Icon = style.icon;
                    return (
                      <li key={item.sector_code}>
                        <Link
                          href={sectorHref(sp, item.sector_code)}
                          scroll={false}
                          aria-current={on ? 'true' : undefined}
                          className={cn(
                            'grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2.5 rounded-xl sm:grid-cols-[minmax(6.5rem,200px)_minmax(4rem,1fr)_5.5rem] sm:gap-4 px-3 py-3.5 transition-colors',
                            'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus',
                            on ? 'bg-brand/8' : 'hover:bg-surface',
                          )}
                        >
                          <span className="flex min-w-0 items-center gap-2.5 text-[14px] font-semibold text-heading">
                            <span
                              className={cn(
                                'flex size-7 shrink-0 items-center justify-center rounded-md',
                                style.className,
                              )}
                            >
                              <Icon className="size-4" aria-hidden />
                            </span>
                            <span className="truncate">{item.name}</span>
                          </span>
                          <span className="relative col-span-2 row-start-2 block h-7 rounded-md bg-surface-2 sm:col-span-1 sm:row-start-auto">
                            {item.average_score !== null && (
                              <span
                                className={cn(
                                  'absolute inset-y-0 left-0 rounded-md',
                                  on ? 'bg-brand' : 'bg-brand/45',
                                )}
                                style={{ width: `${clamp(item.average_score)}%` }}
                              />
                            )}
                            {item.previous_average !== null && (
                              <span
                                className="absolute -inset-y-1 w-[3px] rounded bg-label"
                                style={{
                                  left: `calc(${clamp(item.previous_average)}% - 1px)`,
                                }}
                                title={`Año anterior: ${formatScore(item.previous_average)}`}
                              />
                            )}
                            {average !== null && (
                              <span
                                className="absolute -inset-y-1.5 w-0.5 bg-heading"
                                style={{ left: `${clamp(average)}%` }}
                                title={`Promedio regional: ${formatScore(average)}`}
                              />
                            )}
                          </span>
                          <span className="text-right">
                            <span className="text-xl font-bold text-heading">
                              {formatScore(item.average_score)}
                            </span>
                            {item.change !== null && (
                              <span
                                className={cn(
                                  'ml-2 rounded-full px-2 py-0.5 text-xs font-semibold',
                                  item.change >= 0 ? 'bg-success-soft text-success' : 'bg-danger-soft text-danger',
                                )}
                              >
                                {signedPoints(item.change)}
                              </span>
                            )}
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
                <div className="hidden grid-cols-[minmax(6.5rem,200px)_minmax(4rem,1fr)_5.5rem] gap-4 px-3 pt-2 sm:grid">
                  <span />
                  <span className="flex justify-between text-[11px] text-label">
                    {[0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100].map((tick) => (
                      <span key={tick}>{tick}</span>
                    ))}
                  </span>
                  <span />
                </div>
                {average !== null && (
                  <p className="mx-3 mt-3 text-[11px] text-muted-text">
                    Línea vertical oscura: promedio de todas las ocupaciones (
                    {formatScore(average)}).
                  </p>
                )}
                <SourceLine source="Fuentes: ILOSTAT, SIMEL (INE Chile) y OIT (2025)">
                  <Link href="/metodologia/ise" className="text-link hover:underline">
                    ¿Cómo se calcula el ISE?
                  </Link>
                </SourceLine>
              </>
            )
          }
          rail={
            selected && (
              <RailCard>
                <Eyebrow>Sector elegido</Eyebrow>
                <h2 className="text-[22px] leading-tight font-bold text-heading">
                  {selected.name}
                </h2>
                <div className="grid grid-cols-2 gap-3">
                  <Stat label="Ocupaciones" value={String(selected.occupations)} />
                  <Stat label="Nivel" value={selected.level_label ?? '—'} />
                  {salaryUsd !== null ? (
                    <Stat
                      label="Salario medio"
                      value={formatUsd(salaryUsd)}
                      sub={salaryPpp !== null ? `${formatUsd(salaryPpp)} PPA` : undefined}
                    />
                  ) : salaryPpp !== null ? (
                    <Stat label="Salario medio (PPA)" value={formatUsd(salaryPpp)} />
                  ) : (
                    <Stat label="Salario medio" value="—" />
                  )}
                  <Stat
                    label="Exposición a la IA"
                    value={`${selected.automation_average === null ? '—' : formatIndex01(selected.automation_average)} de 1`}
                  />
                </div>
                {selected.top_occupation && (
                  <div className="border-t border-card-border pt-3">
                    <p className="text-[11px] text-label">Ocupación con mayor ISE</p>
                    <Link
                      href={`/ocupaciones/${selected.top_occupation.occupation_code}?country=${selected.top_occupation.country_iso3}`}
                      className="mt-1 block text-sm leading-snug font-semibold text-heading hover:text-link"
                    >
                      {selected.top_occupation.name}
                    </Link>
                    <p className="mt-0.5 text-[13px] text-body">
                      {names[selected.top_occupation.country_iso3] ??
                        selected.top_occupation.country_iso3}{' '}
                      · ISE {formatScore(selected.top_occupation.score)}
                    </p>
                  </div>
                )}
                <Link
                  href={`/ocupaciones?${new URLSearchParams({
                    sector: selected.sector_code,
                    ...(sp.year ? { year: sp.year } : {}),
                  })}`}
                  className={buttonCls}
                >
                  Ver las ocupaciones del sector{data.year ? ` en ${data.year}` : ''} →
                </Link>
              </RailCard>
            )
          }
        />

        <IseWeightsCard />

        <HowCalculated types={['employability_index']} title="¿Cómo se calcula el ISE?" />
      </div>
    </Page>
  );
}
