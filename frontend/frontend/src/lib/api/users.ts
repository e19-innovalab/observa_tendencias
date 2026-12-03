import { z } from 'zod';
import { UserSchema } from '../schemas/auth';
import { apiGet } from './client';

export const UsersPageSchema = z.object({
  total: z.number(),
  limit: z.number(),
  offset: z.number(),
  items: z.array(UserSchema),
});

export const UserOptionsSchema = z.object({
  roles: z.array(z.object({ role: z.string(), label: z.string(), permissions: z.array(z.string()) })),
  statuses: z.record(z.string(), z.string()),
  password_min_length: z.number(),
  default_role: z.string(),
});
export type UserOptions = z.infer<typeof UserOptionsSchema>;

export const getUsers = (
  params: { q?: string; role?: string; sector?: string; status?: string; limit: number; offset: number },
  token: string | null,
) => apiGet('/users', UsersPageSchema, params, 0, { token });

export const getUserOptions = (token: string | null) =>
  apiGet('/users/options', UserOptionsSchema, {}, 0, { token });
