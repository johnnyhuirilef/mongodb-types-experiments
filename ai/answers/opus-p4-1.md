```ts
import type { Request, Response, NextFunction } from 'express';
import { MongoServerError, ObjectId, type Collection } from 'mongodb';
import type { User } from './user';

const ROLES: readonly User['role'][] = ['admin', 'member'];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type ParseResult =
  | { ok: true; data: Partial<User> }
  | { ok: false; error: string };

function parseUserPatch(body: unknown): ParseResult {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    return { ok: false, error: 'El body debe ser un objeto JSON' };
  }

  // Solo se copian campos conocidos: evita mass assignment e inyección de operadores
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

export function patchUser(users: Collection<User>) {
  return async (
    req: Request<{ id: string }>,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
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
      if (err instanceof MongoServerError && err.code === 11000) {
        res.status(409).json({ error: 'El email ya está en uso' });
        return;
      }
      next(err);
    }
  };
}

// Requiere express.json(). IMPORTANTE: protege la ruta con autenticación y
// autorización; sin ellas, cualquiera podría asignarse role: 'admin'.
// app.patch('/users/:id', requireAuth, requireAdmin, patchUser(users));
```
