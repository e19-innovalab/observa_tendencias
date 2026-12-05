import { Info } from 'lucide-react';
import { getMethodologies } from '@/lib/api/methodologies';

const PARTS = [
  { key: 'net_demand', label: 'Demanda', color: 'bg-heading' },
  { key: 'salary_ppp', label: 'Salario PPA', color: 'bg-brand' },
  { key: 'automation_risk', label: 'Riesgo de automatización', color: 'bg-info' },
] as const;

export async function IseWeightsCard() {
  const current = await getMethodologies('employability_index')
    .then((list) => list.find((m) => m.is_current))
    .catch(() => undefined);
  const weights = current?.params.weights as Record<string, number> | undefined;
  if (!current || !weights) return null;

  const total = PARTS.reduce((sum, p) => sum + (weights[p.key] ?? 0), 0);
  if (total <= 0) return null;
  const parts = PARTS.map((p) => ({ ...p, pct: Math.round(((weights[p.key] ?? 0) / total) * 100) }));
  const formula = current.description_md?.split('\n')[0];

  return (
    <section className="flex flex-col gap-5 rounded-xl border border-info-soft bg-info-soft/60 px-6 py-5 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex gap-3 lg:max-w-xl">
        <Info className="mt-0.5 size-4.5 shrink-0 text-heading" aria-hidden />
        <div>
          <h2 className="text-[15px] font-semibold text-heading">Índice orientativo por ocupación</h2>
          {formula && <p className="mt-1 text-[12.5px] leading-relaxed text-muted-text">{formula}</p>}
        </div>
      </div>
      <div className="w-full lg:max-w-md">
        <div
          className="flex h-2.5 overflow-hidden rounded-full"
          role="img"
          aria-label={`Pesos del ISE: ${parts.map((p) => `${p.label} ${p.pct} %`).join(', ')}`}
        >
          {parts.map((p) => (
            <span key={p.key} className={p.color} style={{ width: `${p.pct}%` }} />
          ))}
        </div>
        <ul className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-[11.5px] text-body">
          {parts.map((p) => (
            <li key={p.key} className="flex items-center gap-1.5">
              <span className={`size-2 rounded-full ${p.color}`} aria-hidden />
              {p.label}: <strong className="font-semibold text-heading">{p.pct}%</strong>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
