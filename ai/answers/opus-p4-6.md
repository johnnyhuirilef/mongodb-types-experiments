```ts
import type { Request, Response, NextFunction } from 'express';
import { ObjectId, MongoServerError, type Collection } from 'mongodb';
import type { User } from './user';

const ROLES: readonly User['role'][] = ['admin', 'member'];

// Solo copia campos conocidos y con el tipo correcto: evita inyectar
// operadores de MongoDB o campos arbitrarios desde el body.
function parseUserPatch(body: unknown): Partial<User> | null {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    return null;
  }

  const { name, email, role, ...rest } = body as Record<string, unknown>;
  if (Object.keys(rest).length > 0) return null;

  const patch: Partial<User> = {};

  if (name !== undefined) {
    if (typeof name !== 'string' || name.trim() === '') return null;
    patch.name = name.trim();
  }

  if (email !== undefined) {
    if (typeof email !== 'string') return null;
    const normalized = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) return null;
    patch.email = normalized;
  }

  if (role !== undefined) {
    if (!ROLES.includes(role as User['role'])) return null;
    patch.role = role as User['role'];
  }

  return Object.keys(patch).length > 0 ? patch : null;
}

export function patchUserHandler(users: Collection<User>) {
  return async (
    req: Request<{ id: string }>,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const { id } = req.params;

      if (!/^[0-9a-fA-F]{24}$/.test(id)) {
        res.status(400).json({ error: 'ID inválido' });
        return;
      }

      const patch = parseUserPatch(req.body);
      if (!patch) {
        res.status(400).json({ error: 'Datos de actualización inválidos' });
        return;
      }

      // TODO: exigir que quien llama sea admin (sobre todo para cambiar `role`)
      // según el middleware de autenticación del proyecto.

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
      if (err instanceof MongoServerError && err.code === 11000) {
        res.status(409).json({ error: 'El email ya está en uso' });
        return;
      }
      next(err);
    }
  };
}

// Requiere app.use(express.json())
// app.patch('/users/:id', patchUserHandler(users));
```
