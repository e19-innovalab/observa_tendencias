import Image from 'next/image';
import Link from 'next/link';

export function LandingFooter() {
  return (
    <footer className="bg-heading">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-6 text-xs text-white/70">
        <div className="flex flex-wrap items-center gap-5">
          <Image src="/predix-horizontal-blanco.svg" alt="Predix" width={112} height={32} className="h-8 w-auto" />
          <p>Observatorio Predictivo de Tendencias Laborales y Educativas · Argentina, Chile y Uruguay · Innova Lab</p>
        </div>
        <Link href="/equipo" className="font-semibold text-white hover:underline">Equipo de Predix</Link>
      </div>
    </footer>
  );
}
