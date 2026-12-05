'use client';

import { startTransition, useActionState, useEffect, useRef } from 'react';
import { Pencil, UserPlus, X } from 'lucide-react';
import { saveUser, type UserFormState } from '@/app/(app)/admin/usuarios/actions';
import type { User } from '@/lib/schemas/auth';

type Option = { value: string; label: string };

const field =
  'h-11 w-full rounded-lg border border-card-border bg-canvas px-3 text-sm text-body focus-visible:border-brand focus-visible:outline-2 focus-visible:outline-focus';
const label = 'mb-1.5 block text-sm font-semibold text-heading';

export function UserDialog({
  user,
  roles,
  sectors,
  countries,
  defaultRole,
  minLength,
}: {
  user?: User;
  roles: Option[];
  sectors: Option[];
  countries: string[];
  defaultRole: string;
  minLength: number;
}) {
  const box = useRef<HTMLDialogElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const [state, action, pending] = useActionState<UserFormState, FormData>(saveUser, {});
  const edit = !!user;

  useEffect(() => {
    if (state.ok) {
      box.current?.close();
      form.current?.reset();
    }
  }, [state]);

  return (
    <>
      {edit ? (
        <button
          type="button"
          onClick={() => box.current?.showModal()}
          aria-label={`Editar a ${user.full_name}`}
          title="Editar"
          className="flex size-8 items-center justify-center rounded-md text-muted-text hover:bg-surface-alt hover:text-heading"
        >
          <Pencil className="size-4" aria-hidden />
        </button>
      ) : (
        <button
          type="button"
          onClick={() => box.current?.showModal()}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand px-4 text-sm font-semibold text-white hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          <UserPlus className="size-4" aria-hidden />
          Crear una cuenta
        </button>
      )}

      <dialog
        ref={box}
        className="m-auto w-[min(44rem,calc(100vw-2rem))] rounded-2xl bg-canvas p-0 text-left shadow-xl backdrop:bg-heading/40 backdrop:backdrop-blur-sm"
      >
        <form
          ref={form}
          onSubmit={(e) => {
            e.preventDefault();
            const data = new FormData(e.currentTarget);
            startTransition(() => action(data));
          }}
          className="p-7"
        >
          {edit && <input type="hidden" name="user_id" value={user.user_id} />}
          <div className="mb-6 flex items-center gap-3">
            {edit ? <Pencil className="size-5 text-heading" aria-hidden /> : <UserPlus className="size-5 text-heading" aria-hidden />}
            <h2 className="text-xl font-bold text-heading">{edit ? 'Editar cuenta' : 'Crear una cuenta'}</h2>
            <button
              type="button"
              onClick={() => box.current?.close()}
              aria-label="Cerrar"
              className="ml-auto flex size-8 items-center justify-center rounded-md text-muted-text hover:bg-surface-alt"
            >
              <X className="size-5" aria-hidden />
            </button>
          </div>

          <div className="grid gap-x-5 gap-y-4 sm:grid-cols-2">
            <div>
              <label htmlFor={`email-${user?.user_id ?? 'nuevo'}`} className={label}>Correo electrónico</label>
              <input
                id={`email-${user?.user_id ?? 'nuevo'}`}
                name="email"
                type="email"
                required={!edit}
                disabled={edit}
                defaultValue={user?.email}
                className={`${field} disabled:bg-surface disabled:text-muted-text`}
              />
            </div>
            <div>
              <label htmlFor={`name-${user?.user_id ?? 'nuevo'}`} className={label}>Nombre y apellido</label>
              <input id={`name-${user?.user_id ?? 'nuevo'}`} name="full_name" required defaultValue={user?.full_name} className={field} />
            </div>
            <div>
              <label htmlFor={`role-${user?.user_id ?? 'nuevo'}`} className={label}>Rol</label>
              <select id={`role-${user?.user_id ?? 'nuevo'}`} name="role" defaultValue={user?.role ?? defaultRole} className={field}>
                {roles.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor={`sector-${user?.user_id ?? 'nuevo'}`} className={label}>Sector de interés</label>
              <select id={`sector-${user?.user_id ?? 'nuevo'}`} name="sector_code" defaultValue={user?.sector_code ?? ''} className={field}>
                <option value="">Todos (transversal)</option>
                {sectors.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
            </div>
            <fieldset>
              <legend className={label}>Ámbito / País</legend>
              <div className="flex h-11 items-center gap-5">
                {countries.map((c) => (
                  <label key={c} className="inline-flex items-center gap-2 text-sm text-body">
                    <input type="checkbox" name="countries" value={c} defaultChecked={user?.countries.includes(c)} className="size-4 accent-brand" />
                    {c}
                  </label>
                ))}
              </div>
            </fieldset>
            <div>
              <label htmlFor={`pass-${user?.user_id ?? 'nuevo'}`} className={label}>{edit ? 'Nueva contraseña (opcional)' : 'Contraseña inicial'}</label>
              <input
                id={`pass-${user?.user_id ?? 'nuevo'}`}
                name="password"
                type="password"
                autoComplete="new-password"
                required={!edit}
                minLength={minLength}
                placeholder={`Mínimo ${minLength} caracteres`}
                className={field}
              />
            </div>
          </div>

          <p className="mt-6 border-b border-card-border pb-5 text-[13px] leading-relaxed text-muted-text">
            Roles: {roles.map((r) => r.label).join(', ')}. Sin país marcado, la cuenta ve toda la región. Compartí la contraseña inicial por un canal seguro; la persona puede cambiarla después.
          </p>

          {state.error && (
            <p role="alert" className="mt-4 rounded-md border border-alert-critical-border bg-alert-critical-bg px-3 py-2 text-sm text-alert-critical-text">
              {state.error}
            </p>
          )}

          <div className="mt-5 flex justify-end gap-3">
            <button type="button" onClick={() => box.current?.close()} className="h-11 rounded-lg border border-card-border bg-surface px-5 text-sm font-medium text-body hover:bg-surface-alt">
              Cancelar
            </button>
            <button type="submit" disabled={pending} className="h-11 rounded-lg bg-heading px-5 text-sm font-semibold text-white hover:bg-brand-deep disabled:opacity-60">
              {pending ? 'Guardando…' : edit ? 'Guardar cambios' : 'Crear cuenta'}
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
