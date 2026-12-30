```ts
import type { Request, Response, NextFunction } from 'express';
import { ObjectId, type Collection } from 'mongodb';
import type { User } from './user';

declare const users: Collection<User>;

const ALLOWED_FIELDS = ['name', 'email', 'role'] as const;
const ROLES: readonly unknown[] = ['admin', 'member'] satisfies User['role'][];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type ParseResult =
  | { ok: true; data: Partial<User> }
  | { ok: false; error: string };

function parseUserPatch(body: unknown): ParseResult {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    return { ok: false, error: 'El body debe ser un objeto JSON' };
  }

  const input = body as Record<string, unknown>;
  const unknownFields = Object.keys(input).filter(
    (key) => !(ALLOWED_FIELDS as readonly string[]).includes(key),
  );
  if (unknownFields.length > 0) {
    return { ok: false, error: `Campos no permitidos: ${unknownFields.join(', ')}` };
  }

  const data: Partial<User> = {};

  if (input.name !== undefined) {
    if (typeof input.name !== 'string' || input.name.trim() === '') {
      return { ok: false, error: 'name debe ser un string no vacío' };
    }
    data.name = input.name.trim();
  }

  if (input.email !== undefined) {
    if (typeof input.email !== 'string' || !EMAIL_REGEX.test(input.email.trim())) {
      return { ok: false, error: 'email no es válido' };
    }
    data.email = input.email.trim();
  }

  if (input.role !== undefined) {
    if (!ROLES.includes(input.role)) {
      return { ok: false, error: 'role debe ser "admin" o "member"' };
    }
    data.role = input.role as User['role'];
  }

  if (Object.keys(data).length === 0) {
    return { ok: false, error: 'No hay campos para actualizar' };
  }

  return { ok: true, data };
}

// Requiere express.json() y un middleware previo de autenticación/autorización:
// este handler permite cambiar `role`, así que solo debe exponerse a administradores.
export async function patchUser(
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { id } = req.params;
    if (!/^[0-9a-fA-F]{24}$/.test(id)) {
      res.status(400).json({ error: 'id no válido' });
      return;
    }

    const parsed = parseUserPatch(req.body);
    if (!parsed.ok) {
      res.status(400).json({ error: parsed.error });
      return;
    }

    const result = await users.updateOne(
      { _id: new ObjectId(id) },
      { $set: parsed.data },
    );

    if (result.matchedCount === 0) {
      res.status(404).json({ error: 'Usuario no encontrado' });
      return;
    }

    res.status(204).end();
  } catch (err) {
    next(err);
  }
}

// app.patch('/users/:id', requireAdmin, patchUser);
```
