import Link from 'next/link';
import { RefreshCw } from 'lucide-react';
import { CountryFilter } from '@/components/data/CountryFilter';
import { FullscreenChart } from '@/components/data/FullscreenChart';
import { LinesChart } from '@/components/data/LinesChart';
import { UrlSelect } from '@/components/data/UrlSelect';
import { ErrorNote } from '@/components/data/ui';
import { ChartCard } from '@/components/ui/charts/ChartCard';
import { COUNTRY_COLORS, FALLBACK_COLOR } from '@/components/ui/charts/chartTheme';
import { FilterLabel, FilterPanel } from '@/components/ui/filters/FilterPanel';
import { ApiError } from '@/lib/api/client';
import { getGenerationalGap } from '@/lib/api/generational';
import { getCountries } from '@/lib/api/panorama';
import type { Country } from '@/lib/schemas/api';
import type { GenerationalGap } from '@/lib/schemas/generational';
import { formatValue } from '@/lib/utils/format';

const one = new Intl.NumberFormat('es-AR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const two = new Intl.NumberFormat('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

type Params = { country?: string; desde?: string; hasta?: string };

export async function GenerationalGapView({ sp, expand = false }: { sp?: Params; expand?: boolean }) {
  let gap: GenerationalGap;
  let countries: Country[];
  try {
    [gap, countries] = await Promise.all([getGenerationalGap(), getCountries()]);
  } catch (e) {
    return (
      <ErrorNote
        message={e instanceof ApiError ? e.message : 'Error inesperado al cargar los datos.'}
      />
    );
  }

  if (!gap.countries.some((country) => country.latest)) {
    return (
      <p className="rounded-xl border border-dashed border-card-border bg-rail px-4 py-24 text-center text-sm text-muted-text">
        Todavía no hay datos de la brecha generacional.
      </p>
    );
  }

  return <GenerationalGapSection gap={gap} countries={countries} sp={sp} expand={expand} />;
}

function GenerationalGapSection({
  gap,
  countries,
  sp,
  expand,
}: {
  gap: GenerationalGap;
  countries: Country[];
  sp?: Params;
  expand: boolean;
}) {
  const names = Object.fromEntries(countries.map((country) => [country.iso3, country.name_es]));
  const country = countries.find((c) => c.iso3 === sp?.country)?.iso3;
  const years = [...new Set(gap.countries.flatMap((c) => c.points.map((p) => p.year)))].sort(
    (a, b) => a - b,
  );
  const first = years[0];
  const last = years.at(-1)!;
  const pick = (value: string | undefined, fallback: number) =>
    value && years.includes(Number(value)) ? Number(value) : fallback;
  let from = pick(sp?.desde, first);
  let to = pick(sp?.hasta, last);
  if (from > to) [from, to] = [to, from];

  const withData = gap.countries
    .filter((c) => c.latest && (!country || c.country_iso3 === country))
    .sort((a, b) => b.latest!.ratio - a.latest!.ratio);
  const inRange = (year: number) => year >= from && year <= to;

  const series = withData.map((c) => ({
    key: c.country_iso3,
    label: names[c.country_iso3] ?? c.country_iso3,
    color: COUNTRY_COLORS[c.country_iso3] ?? FALLBACK_COLOR,
    points: c.points
      .filter((p) => inRange(p.year))
      .map((p) => ({ period: String(p.year), start: `${p.year}-01-01`, value: p.ratio })),
  }));

  const table = {
    columns: ['País', 'Año', `${gap.youth.name} (%)`, `${gap.total.name} (%)`, 'Brecha (veces)'],
    rows: withData.flatMap((c) =>
      c.points
        .filter((p) => inRange(p.year))
        .map((p) => [
          names[c.country_iso3] ?? c.country_iso3,
          p.year,
          two.format(p.youth),
          two.format(p.total),
          two.format(p.ratio),
        ]),
    ),
  };

  const yearOptions = (fallback: number) =>
    years.map((y) => ({ value: y === fallback ? '' : String(y), label: String(y) }));

  return (
    <section aria-label={gap.title} className="flex flex-col gap-4">
      {sp && (
        <FilterPanel>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <FilterLabel>Países</FilterLabel>
              <CountryFilter countries={countries} value={country ?? ''} />
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <UrlSelect name="desde" label="Desde" value={from === first ? '' : String(from)} options={yearOptions(first)} />
              <UrlSelect name="hasta" label="Hasta" value={to === last ? '' : String(to)} options={yearOptions(last)} />
              <Link
                href="?tab=brecha"
                scroll={false}
                aria-label="Limpiar filtros"
                title="Limpiar filtros"
                className="flex size-9 items-center justify-center rounded-lg border border-card-border bg-canvas text-label hover:border-line hover:text-heading focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
              >
                <RefreshCw className="size-4" aria-hidden />
              </Link>
            </div>
          </div>
        </FilterPanel>
      )}

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_18.5rem]">
        <ChartCard
          title={`${gap.youth.name} sobre ${gap.total.name.toLowerCase()}`}
          subtitle={gap.description}
          table={table}
          downloadName="brecha-generacional.csv"
          sourceName={`${gap.source ?? '—'} · ${gap.youth.name} y ${gap.total.name.toLowerCase()}, de las mismas encuestas de hogares`}
          updatedAt={String(last)}
          methodologyHref="/metodologia/indicadores"
        >
          {expand ? (
            <FullscreenChart title="Brecha generacional por país y año">
              <LinesChart series={series} unit="ratio" ariaLabel="Brecha generacional por país y año" />
            </FullscreenChart>
          ) : (
            <LinesChart series={series} unit="ratio" ariaLabel="Brecha generacional por país y año" />
          )}
        </ChartCard>

        <div className="flex flex-col gap-4">
          {withData.map((c) => (
            <div
              key={c.country_iso3}
              className="rounded-xl border border-card-border bg-canvas p-5 shadow-[var(--shadow-card)]"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-[12.5px] text-body">
                  <span
                    className="size-2.5 rounded-full"
                    style={{ background: COUNTRY_COLORS[c.country_iso3] ?? FALLBACK_COLOR }}
                    aria-hidden
                  />
                  {names[c.country_iso3] ?? c.country_iso3}
                </span>
                <span className="text-xl font-bold text-heading tabular-nums">
                  {one.format(c.latest!.ratio)}×
                </span>
              </div>
              <p className="mt-3 text-[13px] leading-snug font-semibold text-heading">{c.headline}</p>
              <p className="mt-3 text-[11px] text-muted-text">
                Jóvenes {formatValue(c.latest!.youth, gap.youth.unit)} · todos{' '}
                {formatValue(c.latest!.total, gap.total.unit)}
                {c.points.length > 1 &&
                  ` · en ${c.points[0].year} era ${one.format(c.points[0].ratio)}×`}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
