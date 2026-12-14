import { ArrowLeft } from 'lucide-react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { LandingFooter } from '@/components/ui/layout/LandingFooter';
import { LandingHeader } from '@/components/ui/layout/LandingHeader';

export const metadata: Metadata = { title: 'El Equipo Detrás' };

type Member = { name: string; role: string; photo?: string; linkedin?: string; github?: string };

const TEAM: { title: string; members: Member[] }[] = [
  {
    title: 'Diseño UX/UI',
    members: [
      { name: 'Gisella Franco', role: 'Diseñadora UX/UI', photo: 'gisella-franco.png', linkedin: 'https://www.linkedin.com/in/gisella-franco/', github: 'https://github.com/kikyomu' },
    ],
  },
  {
    title: 'Frontend',
    members: [
      { name: 'María Eugenia Tamborelli', role: 'Frontend Developer', photo: 'eugenia-tamborelli.png', linkedin: 'https://www.linkedin.com/in/eugenia-tamborelli-956495218', github: 'https://github.com/eugetamborelli' },
      { name: 'Cheri Castañeda', role: 'Frontend Developer', photo: 'cheri-castaneda.png', linkedin: 'https://www.linkedin.com/in/cheri-castaneda', github: 'https://github.com/chericastaa' },
    ],
  },
  {
    title: 'Backend',
    members: [
      { name: 'Paula Vergara', role: 'Backend Developer', photo: 'paula-vergara.png', linkedin: 'https://www.linkedin.com/in/paula-vergaradc/', github: 'https://github.com/paulajve' },
      { name: 'Cristian Velazquez', role: 'Backend Developer' },
    ],
  },
  {
    title: 'Data Analytics',
    members: [
      { name: 'Noelia Acuña', role: 'Data Analyst', photo: 'noelia-acuna.png', linkedin: 'https://www.linkedin.com/in/noelia-acuña-83532b2b6', github: 'https://github.com/noelialujanks' },
      { name: 'Carolina Chalabe', role: 'Data Analyst' },
    ],
  },
  {
    title: 'Tester',
    members: [{ name: 'Dayana Tapia', role: 'QA Tester', linkedin: 'https://www.linkedin.com/in/dayanatapia' }],
  },
  {
    title: 'Mentor',
    members: [
      { name: 'Matías Campos', role: 'Mentor', photo: 'matias-campos.png', linkedin: 'https://www.linkedin.com/in/matias-ignacio-campos/', github: 'https://github.com/camposmatias' },
    ],
  },
];

function LinkedinIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden>
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" />
    </svg>
  );
}

function GithubIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden>
      <path d="M12 .3a12 12 0 0 0-3.8 23.38c.6.12.83-.26.83-.57v-2.04c-3.34.73-4.04-1.6-4.04-1.6-.55-1.4-1.34-1.77-1.34-1.77-1.08-.74.09-.73.09-.73 1.2.09 1.83 1.24 1.83 1.24 1.07 1.83 2.8 1.3 3.49 1 .1-.78.42-1.3.76-1.6-2.67-.31-5.47-1.34-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.14-.3-.54-1.52.1-3.18 0 0 1-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.28-1.55 3.29-1.23 3.29-1.23.64 1.66.24 2.88.12 3.18a4.65 4.65 0 0 1 1.23 3.22c0 4.61-2.8 5.62-5.48 5.92.42.36.81 1.1.81 2.22v3.29c0 .32.21.7.82.58A12 12 0 0 0 12 .3Z" />
    </svg>
  );
}

const iconLink = 'flex size-8 items-center justify-center rounded-md border border-card-border text-body hover:border-brand hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus';

function initials(name: string) {
  const parts = name.split(' ');
  return `${parts[0][0]}${parts.at(-1)![0]}`;
}

function MemberCard({ member }: { member: Member }) {
  return (
    <li className="flex flex-col items-center rounded-xl border border-card-border bg-canvas p-5 text-center">
      {member.photo ? (
        <Image src={`/equipo/${member.photo}`} alt={`Foto de ${member.name}`} width={274} height={274} className="size-32 rounded-xl" />
      ) : (
        <span aria-hidden className="flex size-32 items-center justify-center rounded-xl bg-surface-2 text-3xl font-bold text-muted-text">
          {initials(member.name)}
        </span>
      )}
      <h3 className="mt-4 font-semibold text-heading">{member.name}</h3>
      <p className="mt-1 text-[13px] text-body">{member.role}</p>
      {(member.linkedin || member.github) && (
        <div className="mt-4 flex gap-2">
          {member.linkedin && (
            <a href={member.linkedin} target="_blank" rel="noopener noreferrer" aria-label={`LinkedIn de ${member.name}`} className={iconLink}>
              <LinkedinIcon />
            </a>
          )}
          {member.github && (
            <a href={member.github} target="_blank" rel="noopener noreferrer" aria-label={`GitHub de ${member.name}`} className={iconLink}>
              <GithubIcon />
            </a>
          )}
        </div>
      )}
    </li>
  );
}

export default function EquipoPage() {
  return (
    <div className="min-h-screen bg-white">
      <LandingHeader />

      <main className="mx-auto w-full max-w-6xl px-6 py-10 md:py-14">
        <Link href="/" className="inline-flex items-center gap-2 rounded-md border border-line bg-white px-4 py-2 text-sm font-semibold text-heading hover:border-brand">
          <ArrowLeft className="size-4" aria-hidden /> Volver
        </Link>

        <div className="mt-8 max-w-2xl">
          <span className="inline-block rounded-md bg-info-soft px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-brand">Predix — Equipo N°19</span>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-heading md:text-4xl">El Equipo Detrás</h1>
          <p className="mt-3 text-body">Conocé a las mentes creativas y desarrolladores que hicieron posible esta plataforma.</p>
        </div>

        <div className="mt-12 space-y-12">
          {TEAM.map((group, i) => (
            <section key={group.title} aria-labelledby={`grupo-${i}`}>
              <h2 id={`grupo-${i}`} className="border-b border-line pb-2 text-xl font-bold tracking-tight text-heading">{group.title}</h2>
              <ul className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {group.members.map((member) => (
                  <MemberCard key={member.name} member={member} />
                ))}
              </ul>
            </section>
          ))}
        </div>
      </main>

      <LandingFooter />
    </div>
  );
}
