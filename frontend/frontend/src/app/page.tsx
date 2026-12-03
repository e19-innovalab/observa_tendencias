import {
  ArrowRight,
  ArrowRightLeft,
  BadgeCheck,
  Check,
  Compass,
  LayoutGrid,
  SlidersHorizontal,
} from 'lucide-react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { Suspense } from 'react';
import { Logo } from '@/components/brand/Logo';
import { DEFAULT_SECTOR_STYLE, SECTOR_STYLE } from '@/components/sectors/sectorIcons';
import { getCountries, getDashboardSummary, getSectors } from '@/lib/api/panorama';
import { getOccupations } from '@/lib/api/skills';
import { getSources } from '@/lib/api/sources';
import { cn } from '@/lib/utils';
import { formatChange, formatDate, formatValue } from '@/lib/utils/format';

export const metadata: Metadata = { title: 'Observa Tendencias · Observatorio del mercado laboral del Cono Sur' };

const ENTER = '/inicio';

const SOURCE_SCOPE: Record<string, string> = {
  datos_argentina: 'ARG',
  sipa_argentina: 'ARG',
  indicadores_cti_argentina: 'ARG',
  simel_chile: 'CHL',
  mifuturo_chile: 'CHL',
  bcentral_chile: 'CHL',
  ine_uruguay: 'URY',
  mec_uruguay: 'URY',
};

const TAGS: Record<string, string> = {
  REG: 'bg-info-soft text-brand',
  ARG: 'bg-country-arg/10 text-country-arg',
  CHL: 'bg-country-chl/10 text-country-chl',
  URY: 'bg-country-ury/10 text-country-ury',
};

const FEATURES = [
  { title: 'Panorama y Proyecciones', text: 'Compará la evolución de indicadores socioeconómicos, laborales y educativos en Argentina, Chile y Uruguay a través de series históricas observadas y proyecciones orientativas.', verb: 'Explorá', icon: Compass, href: '/panorama-regional' },
  { title: 'Sectores, Ocupaciones y Brechas', text: 'Explorá la dinámica de más de 436 ocupaciones mediante su nivel de empleabilidad (ISE) y salarios reales. Detectá brechas de género y la distancia entre los perfiles formados y el empleo disponible.', verb: 'Analizá', icon: SlidersHorizontal, href: '/ocupaciones' },
  { title: 'Pulso Laboral e Indicadores Propios', text: 'Medí la demanda real del mercado hoy mismo con ofertas activas por sector y provincia, y anticipá cambios acelerados con nuestros índices propios: Moctezuma, Ludita, Reina Roja y Sísifo.', verb: 'Anticipá', icon: LayoutGrid, href: '/pulso' },
  { title: 'Pixi y Alertas Inteligentes', text: 'Consultá a Pixi en tus propias palabras para obtener respuestas respaldadas con fuentes oficiales, y recibí alertas automáticas cuando una tendencia cambia de rumbo.', verb: 'Consultá', icon: ArrowRightLeft, href: '/alertas' },
];

const STEPS = [
  { title: 'Fuentes oficiales', text: 'Se descargan los datos de organismos oficiales e internacionales (OIT, Banco Mundial, institutos de estadística, ministerios) y se guarda cada archivo con su fecha.' },
  { title: 'Análisis', text: 'Se normalizan a clasificaciones comunes (CIUO-08 para ocupaciones, CINE-F 2013 para carreras) y se calculan tendencias, proyecciones, el índice de empleabilidad y las brechas.' },
  { title: 'Resultados', text: 'Cada valor muestra su fuente, su fecha de actualización y la metodología con la que se calculó. Si una fuente cambia un dato, el anterior queda en el historial.' },
];

const SECTOR_TEXT: Record<string, string> = {
  knowledge_economy: 'Software, consultoría, biotecnología y servicios profesionales de exportación.',
  energy: 'Transición energética, renovables, litio, petróleo y generación eléctrica.',
  health: 'Atención hospitalaria, servicios sanitarios, telemedicina e industria farmacéutica.',
  technology: 'Infraestructura digital, centros de datos, cloud y ciberseguridad.',
  tourism: 'Hotelería, gastronomía, conectividad aérea y servicios culturales.',
};

const box = 'mx-auto w-full max-w-6xl px-6';
const eyebrow = 'text-[11px] font-semibold uppercase tracking-[0.12em] text-brand';
const title = 'mt-2 text-3xl font-bold tracking-tight text-heading';
const card = 'rounded-xl border border-card-border bg-canvas';

function Heading({ tag, text, sub }: { tag: string; text: string; sub?: string }) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <p className={eyebrow}>{tag}</p>
      <h2 className={title}>{text}</h2>
      {sub && <p className="mt-3 text-body">{sub}</p>}
    </div>
  );
}

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      <header className="sticky top-0 z-30 border-b border-line bg-white/90 backdrop-blur">
        <div className={cn(box, 'flex items-center justify-between gap-6 py-3')}>
          <div className="flex items-center gap-8">
            <Logo />
            <nav aria-label="Secciones" className="hidden gap-6 text-sm text-body md:flex">
              <a href="#que-encontras" className="hover:text-heading">Qué podés encontrar</a>
              <a href="#como-funciona" className="hover:text-heading">Cómo funciona</a>
              <a href="#fuentes" className="hover:text-heading">Fuentes</a>
              <a href="#alcance" className="hover:text-heading">Alcance</a>
            </nav>
          </div>
          <Link href={ENTER} className="rounded-md bg-brand px-5 py-2 text-sm font-semibold text-white hover:bg-brand-hover">Ingresar</Link>
        </div>
      </header>

      <main>
        <section className="bg-surface">
          <div className={cn(box, 'grid items-center gap-10 py-20 lg:grid-cols-[1.1fr_1fr]')}>
            <div>
              <p className={eyebrow}>Observatorio predictivo de tendencias</p>
              <h1 className="mt-3 max-w-md text-4xl font-bold tracking-tight text-heading md:text-5xl">Explorá, analizá y tomá decisiones</h1>
              <p className="mt-5 max-w-lg text-body">
                Información socioeconómica, laboral y educativa de Argentina, Chile y Uruguay en un solo lugar, para detectar tendencias, comprender brechas y anticipar cambios.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href={ENTER} className="inline-flex items-center gap-2 rounded-md bg-brand px-5 py-3 text-sm font-semibold text-white hover:bg-brand-hover">
                  Explorar el observatorio <ArrowRight className="size-4" aria-hidden />
                </Link>
                <a href="#como-funciona" className="rounded-md border border-line bg-white px-5 py-3 text-sm font-semibold text-heading hover:border-brand">Cómo funciona</a>
              </div>
              <div className="mt-8 flex items-center gap-3 text-xs text-muted-text">
                <span className="flex gap-1.5">
                  {['ARG', 'CHL', 'URY'].map((c) => <span key={c} className={cn('rounded px-1.5 py-0.5 font-semibold', TAGS[c])}>{c}</span>)}
                </span>
                3 países con datos comparables
              </div>
            </div>
            <Suspense fallback={<div className="h-64 animate-pulse rounded-xl bg-surface-2" />}>
              <LiveSnapshot />
            </Suspense>
          </div>
        </section>

        <section className={cn(box, 'grid items-center gap-10 py-20 lg:grid-cols-[1fr_1.4fr]')}>
          <div>
            <p className={eyebrow}>El problema y nuestra solución</p>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-heading">
              El mercado laboral cambia. <span className="text-brand">La información también debería anticipar ese cambio.</span>
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-body">
              Los datos sobre empleo, salarios, formación y habilidades están dispersos entre organismos, formatos y clasificaciones distintas. El observatorio los reúne, los hace comparables entre países y explica cómo se calculó cada número.
            </p>
          </div>
          <Image
            src="/landing-solucion.png"
            alt="Planillas, bases, APIs y más de 15 fuentes oficiales se reúnen en Predix"
            width={1500}
            height={727}
            className="h-auto w-full"
          />
        </section>

        <section id="que-encontras" className="scroll-mt-16 bg-info-soft/50 py-20">
          <div className={box}>
            <Heading tag="Qué podés encontrar" text="Una mirada integrada para tomar mejores decisiones" />
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {FEATURES.map(({ title: name, text, verb, icon: Icon, href }) => (
                <Link key={name} href={href} className={cn(card, 'group flex flex-col p-5 hover:border-brand')}>
                  <h3 className="font-semibold text-heading">{name}</h3>
                  <p className="mt-3 flex-1 text-[13px] leading-relaxed text-body">{text}</p>
                  <span className="mt-5 inline-flex items-center justify-center gap-2 text-sm font-semibold text-brand">
                    <span className="flex size-7 items-center justify-center rounded-full bg-info-soft">
                      <Icon className="size-3.5" aria-hidden />
                    </span>
                    {verb}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section id="como-funciona" className={cn(box, 'scroll-mt-16 py-20')}>
          <Heading tag="Cómo funciona" text="De datos dispersos a información útil" />
          <ol className="mt-10 grid gap-5 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <li key={s.title} className="rounded-xl border border-card-border bg-surface p-6">
                <span className="flex size-9 items-center justify-center rounded-md bg-brand text-sm font-bold text-white">{String(i + 1).padStart(2, '0')}</span>
                <h3 className="mt-5 font-semibold text-heading">{s.title}</h3>
                <p className="mt-2 text-[13px] leading-relaxed text-body">{s.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="bg-surface py-20">
          <div className={box}>
            <Heading
              tag="Vista previa de la plataforma"
              text="Diseñado para la exploración analítica profunda"
              sub="Una interfaz rápida, estructurada e intuitiva. Integra a Pixi, nuestro asistente virtual con inteligencia contextual sobre el mercado regional."
            />
            <Image
              src="/landing-mockup.png"
              alt="Vista previa del Panorama regional de Predix"
              width={1495}
              height={1181}
              className="mx-auto mt-10 h-auto w-full max-w-4xl"
            />
            <div className="mt-8 text-center">
              <Link href={ENTER} className="inline-flex items-center gap-2 rounded-md bg-brand px-8 py-3 text-sm font-semibold text-white hover:bg-brand-hover">
                Ingresar al observatorio <ArrowRight className="size-4" aria-hidden />
              </Link>
            </div>
          </div>
        </section>

        <section id="fuentes" className={cn(box, 'scroll-mt-16 py-20')}>
          <Heading
            tag="Información con respaldo"
            text="Trazabilidad y fuentes oficiales"
            sub="Cada dato indica su fuente y su fecha, y distingue lo observado de lo calculado y lo proyectado."
          />
          <Suspense fallback={<div className="mt-10 h-48 animate-pulse rounded-lg bg-surface-2" />}>
            <SourcesByCountry />
          </Suspense>
        </section>

        <section id="alcance" className={cn(box, 'scroll-mt-16 pb-20')}>
          <Suspense fallback={<div className="h-64 animate-pulse rounded-lg bg-surface-2" />}>
            <Coverage />
          </Suspense>
        </section>

        <section className="py-20 text-center text-white" style={{ backgroundImage: 'var(--gradient-hero)' }}>
          <div className="mx-auto max-w-3xl px-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-white/70">Acceso institucional y gobernanza</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">Comprendé el mercado laboral desde los datos</h2>
            <p className="mt-4 text-white/80">Explorá tendencias, ocupaciones, habilidades y oportunidades a partir de información integrada, comparable y verificable de la región.</p>
            <Link href={ENTER} className="mt-8 inline-flex items-center gap-2 rounded-md bg-white px-5 py-3 text-sm font-semibold text-heading hover:bg-surface">
              Ingresar al observatorio <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
        </section>
      </main>

      <footer className="bg-heading">
        <div className={cn(box, 'flex flex-wrap items-center justify-between gap-4 py-6 text-xs text-white/70')}>
          <div className="flex flex-wrap items-center gap-5">
            <Image src="/predix-horizontal-blanco.svg" alt="Predix" width={112} height={32} className="h-8 w-auto" />
            <p>Observatorio Predictivo de Tendencias Laborales y Educativas · Argentina, Chile y Uruguay · Innova Lab</p>
          </div>
          <Link href="/metodologia/fuentes" className="font-semibold text-white hover:underline">Metodología y fuentes</Link>
        </div>
      </footer>
    </div>
  );
}

async function LiveSnapshot() {
  const countries = await getCountries().catch(() => []);
  const summaries = await Promise.all(countries.map((c) => getDashboardSummary(c.iso3).catch(() => null)));
  const card = (iso3: string) => summaries.find((s) => s?.country_iso3 === iso3)?.highlights[0];
  const first = summaries.find((s) => s?.highlights[0])?.highlights[0];
  if (!first) return null;
  const rows = countries
    .map((c) => ({ c, h: card(c.iso3) }))
    .sort((a, b) => (b.h?.current?.value ?? -Infinity) - (a.h?.current?.value ?? -Infinity));
  return (
    <div className="rounded-2xl border border-card-border bg-white p-6 shadow-[var(--shadow-card)]">
      <p className="text-xs font-bold uppercase tracking-wide text-heading">Último dato: {first.indicator.name}</p>
      <p className="mt-1 text-[11px] text-muted-text">
        {first.indicator.sources.map((s) => s.name).join(', ')}
        {first.current?.source_updated_at ? ` · Actualizado: ${formatDate(first.current.source_updated_at)}` : ''}
      </p>
      <ul className="mt-5 divide-y divide-card-border">
        {rows.map(({ c, h }) => {
          const change = h?.change ?? null;
          const bad = change !== null && change !== 0 && (change > 0) !== (h?.indicator.higher_is_better ?? true);
          return (
            <li key={c.iso3} className="flex items-center justify-between gap-4 py-3.5">
              <span className="text-sm font-semibold text-heading">
                {c.name_es} <span className="ml-1 text-[11px] font-normal text-muted-text">{h?.current?.period?.slice(0, 4)}</span>
              </span>
              <span className="flex items-center gap-3">
                <span className="text-xl font-bold text-heading">{h?.current ? formatValue(h.current.value, h.current.unit) : '—'}</span>
                {change !== null && (
                  <span className={cn('rounded border px-1.5 text-[11px] font-semibold', bad ? 'border-alert-critical-border bg-alert-critical-bg text-alert-critical-text' : 'border-alert-positive-border bg-alert-positive-bg text-alert-positive-text')}>
                    {formatChange(change, h!.change_kind, h!.indicator.unit)}
                  </span>
                )}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

async function SourcesByCountry() {
  const [sources, countries] = await Promise.all([getSources(), getCountries()]);
  const withData = sources.filter((s) => s.last_success_at);
  const groups = [
    { key: 'REG', tag: 'Global', label: 'Regionales e internacionales' },
    ...countries.map((c) => ({ key: c.iso3, tag: c.iso3, label: c.name_es })),
  ].map((g) => ({ ...g, list: withData.filter((s) => (SOURCE_SCOPE[s.code] ?? 'REG') === g.key) }));
  const [regional, ...local] = groups;

  const block = (g: (typeof groups)[number]) => (
    <div key={g.key} className="rounded-xl border border-card-border bg-surface p-5">
      <h3 className="flex items-center gap-2 font-semibold text-heading">
        <span className={cn('rounded px-1.5 py-0.5 text-[10px] font-bold uppercase', TAGS[g.key])}>{g.tag}</span>
        {g.label}
        {g.key === 'REG' && <BadgeCheck className="size-4 text-brand" aria-hidden />}
        <span className="ml-auto text-[11px] font-normal text-muted-text">{g.list.length} {g.list.length === 1 ? 'fuente' : 'fuentes'}</span>
      </h3>
      <ul className="mt-4 space-y-2 text-[12.5px] text-body">
        {g.list.map((s) => {
          const [name, ...rest] = s.name.split(' · ');
          return (
            <li key={s.code} className="flex gap-2 rounded-lg bg-white px-3 py-2">
              <Check className="mt-0.5 size-3.5 shrink-0 text-alert-positive-icon" aria-hidden />
              <span>
                {rest.length ? <><strong className="font-semibold text-heading">{name}</strong> · {rest.join(' · ')}</> : name}
              </span>
            </li>
          );
        })}
        {g.list.length === 0 && <li className="text-muted-text">Sin fuentes con datos todavía.</li>}
      </ul>
    </div>
  );

  return (
    <div className="mt-10 grid items-start gap-5 lg:grid-cols-2">
      {block(regional)}
      <div className="flex flex-col gap-5">{local.map(block)}</div>
    </div>
  );
}

async function Coverage() {
  const [countries, sectors, occupations, sources] = await Promise.all([getCountries(), getSectors(), getOccupations(), getSources()]);
  const featured = occupations.filter((o) => o.is_featured).length;
  const stats = [
    { value: countries.length, label: 'Países integrados', text: countries.map((c) => c.name_es).join(', ') },
    { value: sectors.length, label: 'Sectores estratégicos', text: sectors.map((s) => s.name).join(', ') },
    { value: occupations.length, label: 'Ocupaciones CIUO-08', text: `Todos los grupos primarios de la clasificación, ${featured} de ellas destacadas.` },
    { value: sources.filter((s) => s.last_success_at).length, label: 'Fuentes con datos', text: 'Organismos oficiales e internacionales, con fecha de cada descarga.' },
  ];
  return (
    <>
      <Heading
        tag="Cobertura del observatorio"
        text="Alcance analítico regional"
        sub="Los sectores se definen por actividad económica (CIIU) y las ocupaciones siguen la clasificación internacional CIUO-08, para que los tres países se puedan comparar."
      />
      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map(({ value, label, text }) => (
          <div key={label} className={cn(card, 'p-5')}>
            <p className="text-3xl font-bold text-brand">{value}</p>
            <p className="mt-1 font-semibold text-heading">{label}</p>
            <p className="mt-1 text-[12.5px] text-muted-text">{text}</p>
          </div>
        ))}
      </div>
      <ul className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
        {sectors.map((s) => {
          const style = SECTOR_STYLE[s.sector_code] ?? DEFAULT_SECTOR_STYLE;
          const Icon = style.icon;
          return (
            <li key={s.sector_code} className={cn(card, 'p-4')}>
              <span className="flex size-9 items-center justify-center rounded-md" style={{ background: style.soft, color: style.color }}><Icon className="size-5" aria-hidden /></span>
              <p className="mt-3 font-semibold text-heading">{s.name}</p>
              <p className="mt-1 text-[12px] text-muted-text">{SECTOR_TEXT[s.sector_code] ?? `CIIU ${s.isic_codes.join(', ')}`}</p>
            </li>
          );
        })}
      </ul>
    </>
  );
}
