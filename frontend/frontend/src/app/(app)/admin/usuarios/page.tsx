import { ArrowLeft, ChevronRight, CloudUpload, Home, RefreshCw, RotateCcw, Search, UserX, Users } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { UserDialog } from '@/components/admin/UserDialog';
import { PageSkeleton } from '@/components/data/PageSkeleton';
import { Pager } from '@/components/data/Pager';
import { UrlSelect } from '@/components/data/UrlSelect';
import { ErrorNote } from '@/components/data/ui';
import { ApiError } from '@/lib/api/client';
import { getCountries, getSectors } from '@/lib/api/panorama';
import { getUserOptions, getUsers } from '@/lib/api/users';
import { getToken, requirePermission } from '@/lib/auth/session';
import { PERMISSIONS } from '@/lib/schemas/auth';
import { cn } from '@/lib/utils';
import { formatDate } from '@/lib/utils/format';
import { setUserStatus } from './actions';

export const metadata: Metadata = { title: 'Gestión de usuarios' };

type SearchParams = { q?: string; rol?: string; sector?: string; estado?: string; page?: string };

const PAGE_SIZE = 10;
const initials = (name: string) =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join('');

export default function UsuariosPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  return (
    <>
      <div className="border-b border-card-border">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-start justify-between gap-4 px-4 py-6 sm:px-6">
          <div>
            <nav aria-label="Ruta" className="flex items-center gap-1.5 text-[13px] text-muted-text">
              <Link href="/inicio" className="inline-flex items-center gap-1 hover:text-heading">
                <Home className="size-3.5" aria-hidden /> Inicio
              </Link>
              <ChevronRight className="size-3.5" aria-hidden />
              <span>Administración</span>
              <ChevronRight className="size-3.5" aria-hidden />
              <span className="text-heading">Gestión de usuarios</span>
            </nav>
            <h1 className="mt-3 text-2xl font-bold text-heading">Gestión de usuarios</h1>
            <p className="mt-2 text-sm text-body">Cuentas del observatorio, su rol (qué pueden hacer) y su sector y países de interés.</p>
          </div>
          <Link
            href="/inicio"
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-card-border px-4 text-sm font-medium text-body hover:bg-surface-alt"
          >
            <ArrowLeft className="size-4" aria-hidden /> Volver al observatorio
          </Link>
        </div>
      </div>
      <Suspense fallback={<PageSkeleton />}>
        <UsuariosContent searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function UsuariosContent({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const me = await requirePermission(PERMISSIONS.manageUsers);
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page ?? '1') || 1);
  const token = await getToken();

  let data, options, sectors, countries;
  try {
    [data, options, sectors, countries] = await Promise.all([
      getUsers(
        { q: sp.q, role: sp.rol, sector: sp.sector, status: sp.estado, limit: PAGE_SIZE, offset: (page - 1) * PAGE_SIZE },
        token,
      ),
      getUserOptions(token),
      getSectors(),
      getCountries(),
    ]);
  } catch (e) {
    return (
      <div className="mx-auto max-w-[1600px] px-4 py-8 sm:px-6">
        <ErrorNote message={e instanceof ApiError ? e.message : 'Error inesperado al cargar las cuentas.'} />
      </div>
    );
  }

  const roles = options.roles.map((r) => ({ value: r.role, label: r.label }));
  const sectorOptions = sectors.map((s) => ({ value: s.sector_code, label: s.name }));
  const codes = countries.map((c) => c.iso3);
  const dialog = {
    roles,
    sectors: sectorOptions,
    countries: codes,
    defaultRole: options.default_role,
    minLength: options.password_min_length,
  };
  const filtered = !!(sp.q || sp.rol || sp.sector || sp.estado);

  return (
    <div className="mx-auto max-w-[1600px] space-y-6 px-4 py-6 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-card-border">
        <nav aria-label="Administración" className="flex gap-6 text-sm">
          <span aria-current="page" className="inline-flex items-center gap-2 border-b-2 border-brand pb-3 font-semibold text-heading">
            <Users className="size-4 text-brand" aria-hidden /> Gestión de usuarios
          </span>
          <Link href="/admin/datos" className="inline-flex items-center gap-2 pb-3 text-body hover:text-heading">
            <CloudUpload className="size-4" aria-hidden /> Carga de datos
          </Link>
        </nav>
        <div className="pb-3">
          <UserDialog {...dialog} />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded-xl bg-surface p-4">
        <form className="relative min-w-64 flex-1" role="search">
          {sp.rol && <input type="hidden" name="rol" value={sp.rol} />}
          {sp.sector && <input type="hidden" name="sector" value={sp.sector} />}
          {sp.estado && <input type="hidden" name="estado" value={sp.estado} />}
          <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-text" aria-hidden />
          <input
            name="q"
            defaultValue={sp.q}
            aria-label="Buscar por nombre o correo"
            placeholder="Buscar por nombre o correo electrónico..."
            className="h-10 w-full rounded-lg border border-card-border bg-canvas pr-3 pl-9 text-sm text-body focus-visible:border-brand focus-visible:outline-2 focus-visible:outline-focus"
          />
        </form>
        <UrlSelect name="rol" label="Rol" value={sp.rol ?? ''} options={[{ value: '', label: 'Todos los roles' }, ...roles]} reset={['page']} />
        <UrlSelect name="sector" label="Sector" value={sp.sector ?? ''} options={[{ value: '', label: 'Todos los sectores' }, ...sectorOptions]} reset={['page']} />
        <UrlSelect
          name="estado"
          label="Estado"
          value={sp.estado ?? ''}
          options={[{ value: '', label: 'Cualquier estado' }, ...Object.entries(options.statuses).map(([value, label]) => ({ value, label }))]}
          reset={['page']}
        />
        <Link
          href="/admin/usuarios"
          aria-label="Limpiar filtros"
          title="Limpiar filtros"
          className="flex size-10 items-center justify-center rounded-lg border border-card-border bg-canvas text-label hover:text-heading"
        >
          <RefreshCw className="size-4" aria-hidden />
        </Link>
      </div>

      <section className="overflow-hidden rounded-xl border border-card-border bg-canvas">
        <div className="flex items-center gap-3 border-b border-card-border bg-surface px-5 py-4">
          <Users className="size-4 text-heading" aria-hidden />
          <h2 className="text-[13px] font-bold tracking-[0.06em] text-heading uppercase">Directorio de usuarios registrados</h2>
          <span className="rounded-full border border-card-border bg-canvas px-2.5 py-0.5 text-xs font-medium text-body">
            {data.total} {data.total === 1 ? 'cuenta' : 'cuentas'}
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[64rem] text-sm">
            <thead className="bg-surface-2 text-left text-[10.5px] font-bold tracking-[0.08em] text-label uppercase">
              <tr>
                {['ID', 'Usuario', 'Rol', 'Sector de interés', 'Ámbito / País', 'Último acceso', 'Estado', 'Acciones'].map((h) => (
                  <th key={h} scope="col" className={cn('px-4 py-3', h === 'Acciones' && 'text-right')}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-card-border">
              {data.items.map((u) => {
                const off = u.status !== 'active';
                const self = u.user_id === me.user_id;
                return (
                  <tr key={u.user_id} className={cn(off && 'text-muted-text')}>
                    <td className="px-4 py-3.5 font-mono text-xs text-muted-text">{String(u.user_id).padStart(5, '0')}</td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <span className={cn('flex size-9 shrink-0 items-center justify-center rounded-full bg-surface-2 text-xs font-bold', off ? 'text-muted-text' : 'text-heading')}>
                          {initials(u.full_name)}
                        </span>
                        <div className="min-w-0">
                          <p className={cn('font-semibold', off ? 'line-through' : 'text-heading')}>
                            {u.full_name}
                            {self && <span className="ml-2 rounded border border-card-border px-1 text-[10px] font-semibold text-body">TÚ</span>}
                          </p>
                          <p className="text-xs text-muted-text">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="rounded-full border border-card-border bg-surface px-2.5 py-1 text-xs font-medium">{u.role_label}</span>
                    </td>
                    <td className="px-4 py-3.5">{u.sector_name ?? 'Transversal / Todos'}</td>
                    <td className="px-4 py-3.5">
                      <span className="rounded border border-card-border px-2 py-0.5 text-xs font-semibold">
                        {u.countries.length ? u.countries.join(', ') : 'REGIONAL'}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-xs">{formatDate(u.last_login_at) ?? 'Nunca'}</td>
                    <td className="px-4 py-3.5">
                      <span className={cn('rounded-full border px-2.5 py-0.5 text-xs font-medium', off ? 'border-card-border bg-surface-2' : 'border-alert-positive-border bg-alert-positive-bg text-alert-positive-text')}>
                        {u.status_label}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center justify-end gap-1">
                        <UserDialog user={u} {...dialog} />
                        {!self && (
                          <form action={setUserStatus}>
                            <input type="hidden" name="user_id" value={u.user_id} />
                            <input type="hidden" name="status" value={off ? 'active' : 'suspended'} />
                            <button
                              type="submit"
                              aria-label={off ? `Reactivar a ${u.full_name}` : `Suspender a ${u.full_name}`}
                              title={off ? 'Reactivar' : 'Suspender'}
                              className="flex size-8 items-center justify-center rounded-md text-muted-text hover:bg-surface-alt hover:text-heading"
                            >
                              {off ? <RotateCcw className="size-4" aria-hidden /> : <UserX className="size-4" aria-hidden />}
                            </button>
                          </form>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
              {data.items.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-muted-text">
                    {filtered ? 'No hay cuentas con estos filtros.' : 'Todavía no hay cuentas.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="border-t border-card-border px-5 py-4">
          <Pager total={data.total} pageSize={PAGE_SIZE} label="cuentas" />
        </div>
      </section>
    </div>
  );
}
