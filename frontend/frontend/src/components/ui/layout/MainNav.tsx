'use client';

import { Suspense, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BarChart3, Briefcase, ChevronDown, Factory, Globe, Lightbulb, Menu, Sparkles, User, X } from 'lucide-react';
import { openPixi } from '@/components/assistant/pixi';
import { cn } from '@/lib/utils';

export const ITEMS = [
  { href: '/panorama-regional', label: 'Panorama regional', icon: Globe },
  { href: '/sectores', label: 'Sectores', icon: Factory },
  { href: '/ocupaciones', label: 'Ocupaciones', icon: Briefcase },
  { href: '/habilidades', label: 'Habilidades y formación', icon: Lightbulb },
  { href: '/genero', label: 'Género', icon: User },
];

export const INDICES = [
  { href: '/pulso', label: 'Pulso laboral', name: 'Pulso Laboral (LinkedIn)', hint: 'Demanda y competencia en tiempo real' },
  { href: '/moctezuma', label: 'Indicador Moctezuma', name: 'Moctezuma', hint: 'Brecha tecnológica/social' },
  { href: '/ludita', label: 'Indicador Ludita', name: 'Ludita', hint: 'Riesgo de desplazamiento' },
  { href: '/reina-roja', label: 'Indicador Reina Roja', name: 'Reina Roja', hint: 'Obsolescencia de habilidades' },
  { href: '/sisifo', label: 'Indicador Sísifo', name: 'Sísifo', hint: 'Sobreeducación y subempleo' },
];

export const INDEX_PATHS = ['/pulso', '/moctezuma', '/ludita', '/reina-roja', '/sisifo'];

export function isActive(href: string, pathname: string) {
  if (href === '/ocupaciones') return pathname.startsWith('/ocupaciones');
  if (href === '/sectores') return pathname.startsWith('/sectores');
  if (href === '/panorama-regional') return pathname.startsWith('/panorama-regional');
  if (href === '/habilidades') return pathname.startsWith('/habilidades');
  return pathname === href || pathname.startsWith(`${href}/`);
}

export const pill = (active: boolean, tight = false) =>
  cn(
    'flex shrink-0 items-center gap-2 rounded-full px-3.5 py-1.5 text-[13.5px] font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-focus',
    tight && 'max-xl:px-2.5 max-xl:text-[13px]',
    active ? 'bg-brand text-white' : 'text-body hover:bg-surface-2',
  );

export function NavLabel({ item, active, tight = false }: { item: (typeof ITEMS)[number]; active: boolean; tight?: boolean }) {
  const Icon = item.icon;
  return (
    <>
      <Icon className={cn('size-4', tight && 'max-xl:hidden', active ? 'text-white' : 'text-muted-text')} aria-hidden />
      {item.label}
      {active && <span className="size-1.5 rounded-full bg-white" aria-hidden />}
    </>
  );
}

export function ExpSummary({ active, tight = false }: { active: boolean; tight?: boolean }) {
  return (
    <summary
      className={cn(
        'flex cursor-pointer list-none items-center gap-2 rounded-lg border px-3 py-1.5 text-[13.5px] font-medium whitespace-nowrap focus-visible:outline-2 focus-visible:outline-focus [&::-webkit-details-marker]:hidden',
        tight && 'max-xl:gap-1.5 max-xl:px-2.5 max-xl:text-[13px]',
        active ? 'border-brand bg-brand text-white' : 'border-line bg-canvas text-body hover:bg-surface-2',
      )}
    >
      <BarChart3 className={cn('size-4', tight && 'max-xl:hidden', active ? 'text-white' : 'text-muted-text')} aria-hidden />
      Experimentales
      <ChevronDown className="size-3.5 transition-transform group-open:rotate-180" aria-hidden />
      <span className={cn('rounded px-1.5 py-0.5 text-[9.5px] font-bold tracking-wide', tight && 'max-xl:hidden', active ? 'bg-white/20 text-white' : 'bg-brand text-white')}>
        BETA
      </span>
    </summary>
  );
}

function cerrar(e: React.MouseEvent<HTMLElement>) {
  e.currentTarget.closest('details')?.removeAttribute('open');
}

function IndexLink({ item }: { item: (typeof INDICES)[number] }) {
  return (
    <Link
      href={item.href}
      onClick={cerrar}
      className="block rounded-lg px-3 py-2 hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-focus"
    >
      <span className="block text-[13.5px] font-medium text-heading">{item.name}</span>
      <span className="block text-[12.5px] text-muted-text">{item.hint}</span>
    </Link>
  );
}

export function ExpPanel({ className }: { className?: string }) {
  const [live, ...rest] = INDICES;
  return (
    <div className={cn('absolute top-full z-50 mt-2 w-[600px] max-w-[calc(100vw-2rem)] rounded-xl border border-card-border bg-canvas p-5 shadow-lg', className)}>
      <p className="border-b border-card-border pb-3 text-[13px] text-muted-text">
        Modelos analíticos y fuentes alternativas para el monitoreo regional
      </p>
      <div className="mt-4 grid grid-cols-2 gap-6">
        <div>
          <p className="border-b border-card-border pb-2 text-[11px] font-semibold tracking-[0.08em] text-label uppercase">Tiempo real</p>
          <div className="mt-2 rounded-lg bg-surface-2">
            <IndexLink item={live} />
          </div>
        </div>
        <div className="border-l border-card-border pl-6">
          <p className="border-b border-card-border pb-2 text-[11px] font-semibold tracking-[0.08em] text-label uppercase">Indicadores</p>
          <div className="mt-2 space-y-1">
            {rest.map((item) => (
              <IndexLink key={item.href} item={item} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function NavFallback() {
  return (
    <>
      {ITEMS.map((item) => (
        <span key={item.href} className={pill(false)}>
          <NavLabel item={item} active={false} />
        </span>
      ))}
    </>
  );
}

function useCerrarMenus(pathname: string) {
  useEffect(() => {
    document.querySelectorAll('details[data-menu][open]').forEach((d) => d.removeAttribute('open'));
  }, [pathname]);

  useEffect(() => {
    const cerrar = (e: PointerEvent) => {
      document.querySelectorAll('details[data-menu][open]').forEach((d) => {
        if (!d.contains(e.target as Node)) d.removeAttribute('open');
      });
    };
    document.addEventListener('pointerdown', cerrar);
    return () => document.removeEventListener('pointerdown', cerrar);
  }, []);
}

function NavItems() {
  const pathname = usePathname();
  useCerrarMenus(pathname);
  const indicesActive = INDEX_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );

  return (
    <>
      {ITEMS.map((item) => {
        const active = isActive(item.href, pathname);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? 'page' : undefined}
            className={pill(active)}
          >
            <NavLabel item={item} active={active} />
          </Link>
        );
      })}

      <details data-menu className="group relative shrink-0">
        <ExpSummary active={indicesActive} />
        <ExpPanel className="right-0 xl:right-auto xl:left-0" />
      </details>
    </>
  );
}

const LINK_CELU =
  'block px-4 py-3 text-[14px] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-focus';

function MenuCelu() {
  const pathname = usePathname();
  const enIndices = INDEX_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`));
  const actual =
    ITEMS.find((item) => isActive(item.href, pathname))?.label ?? (enIndices ? 'Experimentales' : 'Secciones');

  return (
    <details data-menu className="group relative">
      <summary
        aria-label="Abrir menú de secciones"
        className="flex h-12 cursor-pointer list-none items-center justify-between px-4 text-[14px] font-semibold text-heading focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-focus [&::-webkit-details-marker]:hidden"
      >
        {actual}
        <Menu className="size-5 text-muted-text group-open:hidden" aria-hidden />
        <X className="hidden size-5 text-muted-text group-open:block" aria-hidden />
      </summary>
      <div className="absolute inset-x-0 top-full z-40 border-b border-card-border bg-canvas py-1 shadow-lg">
        {ITEMS.map((item) => {
          const active = isActive(item.href, pathname);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? 'page' : undefined}
              className={cn(LINK_CELU, active ? 'bg-surface font-semibold text-brand' : 'text-body')}
            >
              {item.label}
            </Link>
          );
        })}
        <details className="group/exp" open={enIndices}>
          <summary className="flex cursor-pointer list-none items-center gap-2 px-4 py-3 text-[14px] text-body focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-focus [&::-webkit-details-marker]:hidden">
            Experimentales
            <span className="rounded bg-brand px-1.5 py-0.5 text-[9.5px] font-bold tracking-wide text-white">BETA</span>
            <ChevronDown className="ml-auto size-4 text-muted-text transition-transform group-open/exp:rotate-180" aria-hidden />
          </summary>
          {INDICES.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={cn(LINK_CELU, 'pl-8', active ? 'bg-surface font-semibold text-brand' : 'text-body')}
              >
                {item.label}
              </Link>
            );
          })}
        </details>
      </div>
    </details>
  );
}

export function MainNav() {
  return (
    <nav aria-label="Principal" className="relative border-b border-card-border bg-surface">
      <div className="mx-auto hidden h-[52px] max-w-[1600px] items-center gap-1 px-4 sm:px-6 lg:flex">
        <Suspense fallback={<NavFallback />}>
          <NavItems />
        </Suspense>
        <button
          type="button"
          onClick={openPixi}
          aria-label="Abrir a Pixi"
          className="ml-auto hidden h-7 shrink-0 items-center gap-1.5 xl:flex rounded-full bg-brand px-3.5 text-[13.5px] font-medium text-white shadow-sm transition-colors hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          <Sparkles className="size-4" aria-hidden />
          Pixi
        </button>
      </div>
      <div className="lg:hidden">
        <Suspense fallback={null}>
          <MenuCelu />
        </Suspense>
      </div>
    </nav>
  );
}
