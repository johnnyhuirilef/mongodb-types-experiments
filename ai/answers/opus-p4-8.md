```ts
import type { Request, Response, NextFunction } from 'express';
import { ObjectId, type Collection } from 'mongodb';
import type { User } from './user';

declare const users: Collection<User>; // reemplaza por tu import real

const ROLES: readonly User['role'][] = ['admin', 'member'];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type ParseResult =
  | { ok: true; data: Partial<User> }
  | { ok: false; error: string };

// Lista blanca de campos: evita asignación masiva e inyección de operadores
function parseUserPatch(body: unknown): ParseResult {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    return { ok: false, error: 'El body debe ser un objeto JSON' };
  }

  const { name, email, role } = body as Record<string, unknown>;
  const data: Partial<User> = {};

  if (name !== undefined) {
    if (typeof name !== 'string' || name.trim() === '') {
      return { ok: false, error: 'name debe ser un string no vacío' };
    }
    data.name = name.trim();
  }

  if (email !== undefined) {
    if (typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
      return { ok: false, error: 'email no es válido' };
    }
    data.email = email.trim();
  }

  if (role !== undefined) {
    if (!ROLES.includes(role as User['role'])) {
      return { ok: false, error: `role debe ser uno de: ${ROLES.join(', ')}` };
    }
    data.role = role as User['role'];
  }

  if (Object.keys(data).length === 0) {
    return { ok: false, error: 'No hay campos válidos para actualizar' };
  }

  return { ok: true, data };
}

export async function patchUser(
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { id } = req.params;

    if (!/^[0-9a-fA-F]{24}$/.test(id)) {
      res.status(400).json({ error: 'id no es válido' });
      return;
    }

    const parsed = parseUserPatch(req.body);
    if (!parsed.ok) {
      res.status(400).json({ error: parsed.error });
      return;
    }

    // TODO: cambiar role debe exigir que quien hace la petición sea admin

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

// Requiere app.use(express.json())
// app.patch('/users/:id', patchUser);
```
