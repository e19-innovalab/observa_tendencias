'use server';

import { revalidatePath } from 'next/cache';
import { ApiError, apiSend } from '@/lib/api/client';
import { getToken, requirePermission } from '@/lib/auth/session';
import { PERMISSIONS, UserSchema } from '@/lib/schemas/auth';

export type UserFormState = { error?: string; ok?: boolean };

function read(form: FormData) {
  return {
    email: String(form.get('email') ?? '').trim(),
    full_name: String(form.get('full_name') ?? '').trim(),
    role: String(form.get('role') ?? '') || null,
    sector_code: String(form.get('sector_code') ?? '') || null,
    countries: form.getAll('countries').map(String),
    password: String(form.get('password') ?? ''),
  };
}

export async function saveUser(_prev: UserFormState, form: FormData): Promise<UserFormState> {
  await requirePermission(PERMISSIONS.manageUsers);
  const id = String(form.get('user_id') ?? '');
  const data = read(form);
  if (!data.full_name) return { error: 'Completá el nombre y apellido.' };
  if (!id && (!data.email || !data.password)) return { error: 'Completá el correo y la contraseña inicial.' };
  try {
    const token = await getToken();
    if (id) {
      const body = {
        full_name: data.full_name,
        role: data.role,
        sector_code: data.sector_code,
        countries: data.countries,
        ...(data.password ? { password: data.password } : {}),
      };
      await apiSend('PATCH', `/users/${id}`, UserSchema, body, { token });
    } else {
      await apiSend('POST', '/users', UserSchema, data, { token });
    }
  } catch (e) {
    return { error: e instanceof ApiError ? e.message : 'No se pudo guardar la cuenta.' };
  }
  revalidatePath('/admin/usuarios');
  return { ok: true };
}

export async function setUserStatus(form: FormData): Promise<void> {
  await requirePermission(PERMISSIONS.manageUsers);
  const id = String(form.get('user_id') ?? '');
  const status = String(form.get('status') ?? '');
  await apiSend('PATCH', `/users/${id}`, UserSchema, { status }, { token: await getToken() });
  revalidatePath('/admin/usuarios');
}
