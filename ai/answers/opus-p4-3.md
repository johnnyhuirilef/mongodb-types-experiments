```ts
import type { Request, Response, NextFunction } from 'express';
import { ObjectId, type Collection } from 'mongodb';
import type { User } from './user';

const ROLES: readonly User['role'][] = ['admin', 'member'];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Lista blanca de campos: evita inyectar operadores o campos arbitrarios
function parseUserPatch(body: unknown): Partial<User> | null {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    return null;
  }

  const { name, email, role } = body as Record<string, unknown>;
  const patch: Partial<User> = {};

  if (name !== undefined) {
    if (typeof name !== 'string' || name.trim() === '') return null;
    patch.name = name.trim();
  }

  if (email !== undefined) {
    if (typeof email !== 'string' || !EMAIL_RE.test(email.trim())) return null;
    patch.email = email.trim();
  }

  if (role !== undefined) {
    if (!ROLES.includes(role as User['role'])) return null;
    patch.role = role as User['role'];
  }

  return Object.keys(patch).length > 0 ? patch : null;
}

export const patchUser =
  (users: Collection<User>) =>
  async (
    req: Request<{ id: string }>,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const { id } = req.params;

      if (!/^[0-9a-f]{24}$/i.test(id)) {
        res.status(400).json({ error: 'ID inválido' });
        return;
      }

      const patch = parseUserPatch(req.body);
      if (!patch) {
        res.status(400).json({ error: 'Body inválido o sin campos para actualizar' });
        return;
      }

      // IMPORTANTE: protege esta ruta con autenticación y permite cambiar
      // `role` solo a administradores; si no, cualquiera podría hacerse admin.
      const result = await users.updateOne(
        { _id: new ObjectId(id) },
        { $set: patch },
      );

      if (result.matchedCount === 0) {
        res.status(404).json({ error: 'Usuario no encontrado' });
        return;
      }

      res.status(204).end();
    } catch (err) {
      next(err);
    }
  };

// Registro (requiere app.use(express.json())):
// app.patch('/users/:id', patchUser(users));
```
