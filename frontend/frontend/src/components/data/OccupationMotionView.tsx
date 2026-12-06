import Link from 'next/link';
import { ChevronDown, ExternalLink, RefreshCw } from 'lucide-react';
import { CountryFilter } from '@/components/data/CountryFilter';
import { FullscreenChart } from '@/components/data/FullscreenChart';
import { MotionChart } from '@/components/data/MotionChart';
import { ErrorNote } from '@/components/data/ui';
import { UrlSeg } from '@/components/data/UrlSeg';
import { FilterLabel, FilterPanel } from '@/components/ui/filters/FilterPanel';
import { ApiError } from '@/lib/api/client';
import { getMotion } from '@/lib/api/motion';
import { getCountries } from '@/lib/api/panorama';

type SearchParams = { burbujas?: string; country?: string };

export async function OccupationMotionView({ sp, expand = false }: { sp: SearchParams; expand?: boolean }) {
  let motion, countries;
  try {
    [motion, countries] = await Promise.all([getMotion(sp.burbujas), getCountries()]);
  } catch (e) {
    return (
      <ErrorNote
        message={e instanceof ApiError ? e.message : 'Error inesperado al cargar los datos.'}
      />
    );
  }

  const names = Object.fromEntries(countries.map((country) => [country.iso3, country.name_es]));
  if (motion.points.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-card-border bg-rail px-4 py-24 text-center text-sm text-muted-text">
        Todavía no hay datos de las ocupaciones en movimiento.
      </p>
    );
  }

  const country = countries.find((c) => c.iso3 === sp.country)?.iso3;
  const data = country
    ? { ...motion, points: motion.points.filter((p) => p.country_iso3 === country) }
    : motion;
  const [intro, ...rest] = (motion.description ?? '').split(' Tocá ');
  const hint = [rest.length ? `Tocá ${rest.join(' Tocá ')}` : '', motion.y.description]
    .filter(Boolean)
    .join(' ');
  const resetHref = sp.burbujas ? `?tab=movimiento&burbujas=${sp.burbujas}` : '?tab=movimiento';

  const chart = (
    <MotionChart
      key={`${motion.y.key}-${country ?? ''}`}
      data={data}
      names={names}
      hint={hint}
      controls={
        <UrlSeg
          name="burbujas"
          label="Indicador"
          value={motion.y.key === motion.y_options[0]?.key ? '' : motion.y.key}
          options={motion.y_options.map((option, index) => ({
            value: index === 0 ? '' : option.key,
            label: option.short_label ?? option.label,
          }))}
          reset={[]}
        />
      }
    />
  );

  return (
    <section className="flex flex-col gap-4" aria-labelledby="motion-title">
      <FilterPanel>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <FilterLabel>Países</FilterLabel>
            <CountryFilter countries={countries} value={country ?? ''} reset={[]} />
          </div>
          <Link
            href={resetHref}
            scroll={false}
            aria-label="Limpiar filtros"
            title="Limpiar filtros"
            className="flex size-9 items-center justify-center rounded-lg border border-card-border bg-canvas text-label hover:border-line hover:text-heading focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          >
            <RefreshCw className="size-4" aria-hidden />
          </Link>
        </div>
      </FilterPanel>

      <section className="overflow-hidden rounded-xl border border-card-border bg-canvas shadow-[var(--shadow-card)]">
        <div className="px-5 pt-5">
          <div className="border-b border-card-border pb-4">
            <h2 id="motion-title" className="text-[19px] leading-tight font-semibold text-heading">
              {motion.title} · {motion.years[0]} - {motion.years.at(-1)}
            </h2>
            <p className="mt-1 max-w-3xl text-[12.5px] leading-relaxed text-muted-text">{intro}</p>
          </div>
        </div>
        <div className="px-5 pt-4 pb-5">
          {expand ? <FullscreenChart title={motion.title}>{chart}</FullscreenChart> : chart}
        </div>
        <footer className="flex flex-wrap items-center justify-end gap-x-3 gap-y-1 border-t border-card-border bg-surface px-5 py-3 text-[10.5px] text-muted-text">
          <span>
            <span className="font-semibold text-body">Fuente:</span> ILOSTAT, SIMEL (INE Chile) y OIT
          </span>
          <span>· Actualizado: {motion.years.at(-1)}</span>
          <Link
            href="/metodologia/ise"
            className="inline-flex items-center gap-1 font-semibold text-link hover:underline"
          >
            Ver metodología
            <ExternalLink className="size-3" aria-hidden />
          </Link>
        </footer>
      </section>

      {motion.notes.length > 0 && (
        <details className="group rounded-xl border border-card-border bg-canvas">
          <summary className="flex cursor-pointer list-none items-center gap-2 px-5 py-4 text-[15px] font-semibold text-heading [&::-webkit-details-marker]:hidden">
            <ChevronDown className="size-4 -rotate-90 transition-transform group-open:rotate-0" aria-hidden />
            ¿Cómo se calcula?
          </summary>
          <ul className="flex flex-col gap-2 px-5 pb-5 text-[13px] leading-relaxed text-body">
            {motion.notes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}
