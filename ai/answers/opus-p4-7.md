```ts
import type { Request, Response, NextFunction } from 'express';
import { ObjectId, MongoServerError, type Collection } from 'mongodb';
import type { User } from './user';

declare const users: Collection<User>; // sustituye por tu import real

const ROLES: readonly User['role'][] = ['admin', 'member'];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type ParseResult =
  | { ok: true; update: Partial<User> }
  | { ok: false; error: string };

// Lista blanca de campos: evita mass assignment e inyección de operadores ($...)
function parseUserUpdate(body: unknown): ParseResult {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    return { ok: false, error: 'El body debe ser un objeto JSON' };
  }

  const { name, email, role } = body as Record<string, unknown>;
  const update: Partial<User> = {};

  if (name !== undefined) {
    if (typeof name !== 'string' || name.trim() === '') {
      return { ok: false, error: 'name debe ser un string no vacío' };
    }
    update.name = name.trim();
  }

  if (email !== undefined) {
    if (typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
      return { ok: false, error: 'email no es válido' };
    }
    update.email = email.trim();
  }

  if (role !== undefined) {
    if (!ROLES.includes(role as User['role'])) {
      return { ok: false, error: `role debe ser uno de: ${ROLES.join(', ')}` };
    }
    // IMPORTANTE: protege la ruta para que solo un admin pueda cambiar role
    update.role = role as User['role'];
  }

  if (Object.keys(update).length === 0) {
    return { ok: false, error: 'No hay campos válidos para actualizar' };
  }

  return { ok: true, update };
}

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

    const parsed = parseUserUpdate(req.body);
    if (!parsed.ok) {
      res.status(400).json({ error: parsed.error });
      return;
    }

    const result = await users.updateOne(
      { _id: new ObjectId(id) },
      { $set: parsed.update },
    );

    if (result.matchedCount === 0) {
      res.status(404).json({ error: 'Usuario no encontrado' });
      return;
    }

    res.status(204).end();
  } catch (err) {
    // Requiere un índice único (p. ej. en email)
    if (err instanceof MongoServerError && err.code === 11000) {
      res.status(409).json({ error: 'El email ya está en uso' });
      return;
    }
    next(err);
  }
}

// Requiere app.use(express.json())
// app.patch('/users/:id', patchUser);
```
