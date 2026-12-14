import Link from 'next/link';
import { Logo } from '@/components/brand/Logo';

const links = [
  { label: 'Qué podés encontrar', href: '/#que-encontras' },
  { label: 'Cómo funciona', href: '/#como-funciona' },
  { label: 'Fuentes', href: '/#fuentes' },
  { label: 'Alcance', href: '/#alcance' },
];

export function LandingHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white/90 backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-6 px-6 py-3">
        <div className="flex items-center gap-8">
          <Logo />
          <nav aria-label="Secciones" className="hidden gap-6 text-sm text-body md:flex">
            {links.map((l) => (
              <a key={l.href} href={l.href} className="hover:text-heading">{l.label}</a>
            ))}
          </nav>
        </div>
        <Link href="/inicio" className="rounded-md bg-brand px-5 py-2 text-sm font-semibold text-white hover:bg-brand-hover">Ingresar</Link>
      </div>
    </header>
  );
}
